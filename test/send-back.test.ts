import {execFileSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, beforeAll, describe, expect, it, vi} from "vitest";
import type {SessionSettings} from "../shared/sessions";

// A throwaway repository, home and `claude` on PATH, set before the server's modules are imported. The fake one logs its
// folder, arguments and messages, and ends each turn at once unless the message says "work"; "leave"
// leaves a command running in the background. Past 100 lines on purpose: one worktree goes through every way back.
const before = {cwd: process.cwd(), home: process.env.HOME, path: process.env.PATH};
const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-back-")));
const root = path.join(base, "project");
const log = path.join(base, "claude.log");
for (const dir of [path.join(root, "job"), path.join(base, "home/.claude"), path.join(base, "bin")]) {
  mkdirSync(dir, {recursive: true});
}
writeFileSync(path.join(base, "bin/claude"), `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
const note = (what) => fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify(what) + "\\n");
const say = (what) => process.stdout.write(JSON.stringify(what) + "\\n");
note({cwd: process.cwd(), resume: args[args.indexOf("--resume") + 1], isResume: args.includes("--resume")});
require("node:readline").createInterface({input: process.stdin}).on("line", (line) => {
  const text = JSON.parse(line).message.content;
  note({text});
  say({type: "system", subtype: "init"});
  if (text === "leave") say({type: "system", subtype: "background_tasks_changed", tasks: [{task_id: "t"}]});
  if (text !== "work") say({type: "result", subtype: "success", is_error: false});
});
`, {mode: 0o755});
process.chdir(root);
process.env.HOME = path.join(base, "home");
process.env.PATH = `${path.join(base, "bin")}${path.delimiter}${before.path}`;

const git = (...args: string[]): void => void execFileSync("git", args, {cwd: root});
writeFileSync(path.join(root, "job/schema.yaml"), "type: object\nproperties: {title: {type: string}, status: {enum: [doing, review]}, qa: {enum: [passed, failed]}}\n");
writeFileSync(path.join(root, "job/index.yaml"), "title: Jobs\nprefix: JOB\nwork: {field: status, review: {doing: review}, send_back: {review: doing}}\n");
const card = path.join(root, "job/JOB-001-x.md");
const status = (): string => /status: (.*)/.exec(readFileSync(card, "utf8"))![1];
const inReview = (): void => writeFileSync(card, "---\ntitle: X\nstatus: review\n---\n");
inReview();
git("init", "-q", "-b", "main");
git("add", ".");
git("-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-qm", "first");

const {openWorktree} = await import("../server/work/open");
const {sendBack} = await import("../server/work/send-back");
const {closeOthers, panelState, sendMessage, stopSession} = await import("../server/sessions/manager");
const {reviewWhenOver} = await import("../server/work/auto-review");
const {transcriptsDir} = await import("../server/claude/config");

const session: SessionSettings = {configDir: "~/.claude", model: "haiku", agent: null, permissionMode: "auto", effort: null};
const back = async (target: string | null, message: string) => sendBack("JOB-001", {target, message, session}, "http://127.0.0.1:1");
const logged = (): Record<string, unknown>[] => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>) : []);
const idle = async (id: string): Promise<void> => vi.waitFor(() => expect(panelState(id)?.liveness).toBe("panel_idle"));

let folder = "";
const transcriptOf = (id: string): void => {
  const dir = transcriptsDir("~/.claude", folder);
  mkdirSync(dir, {recursive: true});
  writeFileSync(path.join(dir, `${id}.jsonl`), `${JSON.stringify({type: "user", timestamp: "2026-01-01T00:00:00.000Z", message: {role: "user", content: "x"}})}\n`);
};
let first = "";
beforeAll(async () => {
  folder = (await openWorktree("JOB-001")).path;
});
afterAll(() => {
  process.chdir(before.cwd);
  Object.assign(process.env, {HOME: before.home, PATH: before.path});
  rmSync(base, {recursive: true, force: true});
});

describe("sending work back", () => {
  it("starts a new session in the same worktree and moves the card", async () => {
    const {sessionId, cardError} = await back(null, "fix it");
    first = sessionId;
    expect([cardError, status()]).toEqual([null, "doing"]);
    expect(logged()).toEqual([{cwd: folder, isResume: false, resume: expect.any(String)}, {text: "fix it"}]);
    await idle(first);
  });

  it("gives the note to a session that waits, in the same process", async () => {
    inReview();
    expect(await back(first, "again")).toEqual({sessionId: first, cardError: null});
    expect(status()).toBe("doing");
    await vi.waitFor(() => expect(logged().slice(2)).toEqual([{text: "again"}]));
    await idle(first);
  });

  it("closes the one that waits when another gets the work, and resumes it when it is picked later", async () => {
    const {sessionId: second} = await back(null, "you do it");
    expect(second).not.toBe(first);
    expect(panelState(first)?.liveness).toBe("inactive");
    await idle(second);
    expect((await back(first, "back to you")).sessionId).toBe(first);
    expect(panelState(second)?.liveness).toBe("inactive");
    expect(logged().slice(-2)).toEqual([{cwd: folder, isResume: true, resume: first}, {text: "back to you"}]);
    await idle(first);
  });

  it("is refused while a session works there, and for a session of another folder", async () => {
    await back(first, "work");
    inReview();
    await expect(back(first, "more")).rejects.toMatchObject({status: 409});
    await expect(back(null, "more")).rejects.toMatchObject({status: 409});
    expect(status()).toBe("review");
    stopSession(first);
    await vi.waitFor(() => expect(panelState(first)?.liveness).toBe("inactive"));
    await expect(back("11111111-2222-3333-4444-555555555555", "x")).rejects.toMatchObject({status: 404});
  });

  it("closes nothing for an agent the worktree does not have, nor a session that left something running", async () => {
    const {sessionId} = await back(null, "leave");
    await idle(sessionId);
    mkdirSync(path.join(root, ".claude/agents"), {recursive: true});
    writeFileSync(path.join(root, ".claude/agents/new.md"), "---\nname: new\ndescription: d\n---\n");
    await expect(sendBack("JOB-001", {target: null, message: "x", session: {...session, agent: "new"}}, "http://127.0.0.1:1")).rejects.toThrow("commit its file");
    await expect(back(null, "x")).rejects.toThrow("still runs 1 background task(s)");
    expect(panelState(sessionId)?.liveness).toBe("panel_idle");
    stopSession(sessionId);
    await vi.waitFor(() => expect(panelState(sessionId)?.liveness).toBe("inactive"));
  });

  it("never closes a session that works, even one that began after the first check", async () => {
    const {sessionId} = await back(null, "wait for me");
    await idle(sessionId);
    sendMessage(sessionId, "work");
    await expect(closeOthers(folder, null)).rejects.toMatchObject({status: 409});
    expect(panelState(sessionId)?.liveness).toBe("panel_running");
    stopSession(sessionId);
    await vi.waitFor(() => expect(panelState(sessionId)?.liveness).toBe("inactive"));
  });

  // Two waits of 2 s: too near vitest's 5 s on a busy machine.
  it("hands a finished turn to review, unless another session has the work by then", {timeout: 20_000}, async () => {
    const doing = (): void => writeFileSync(card, "---\ntitle: X\nstatus: doing\n---\n");
    const {sessionId: done} = await back(null, "finish");
    await idle(done);
    writeFileSync(path.join(folder, "new.txt"), "x\n");
    transcriptOf(done);
    doing();
    // By the session's own turn end: a call from here would race it for the same write.
    await vi.waitFor(() => expect(status()).toBe("review"), {timeout: 10_000});
    const {sessionId: other} = await back(null, "work");
    expect(status()).toBe("doing");
    await reviewWhenOver(done, "JOB-001");
    expect(status()).toBe("doing");
    stopSession(other);
    await vi.waitFor(() => expect(panelState(other)?.liveness).toBe("inactive"));
  });

  it("empties the old QA result once the QA agent has the note", async () => {
    mkdirSync(path.join(base, "home/.claude/agents"), {recursive: true});
    writeFileSync(path.join(base, "home/.claude/agents/qa.md"), "---\nname: qa\ndescription: d\n---\n");
    writeFileSync(card, "---\ntitle: X\nstatus: review\nqa: failed\n---\n");
    const {sessionId, cardError} = await sendBack("JOB-001", {target: null, message: "work", session: {...session, agent: "qa"}}, "http://127.0.0.1:1");
    expect([cardError, status()]).toEqual([null, "doing"]);
    expect(readFileSync(card, "utf8")).not.toMatch(/^qa:/m);
    stopSession(sessionId);
    await vi.waitFor(() => expect(panelState(sessionId)?.liveness).toBe("inactive"));
  });

  it("says so when the session runs but the card could not be moved", async () => {
    writeFileSync(card, "---\ntitle: [\n---\n");
    const {sessionId, cardError} = await back(null, "go");
    expect(cardError).toContain("frontmatter");
    stopSession(sessionId);
    await vi.waitFor(() => expect(panelState(sessionId)?.liveness).toBe("inactive"));
  });
});
