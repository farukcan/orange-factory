import {execFileSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {setTimeout as sleep} from "node:timers/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, beforeAll, describe, expect, it, vi} from "vitest";
import {agentModel, type SessionSettings} from "../shared/sessions";

// A throwaway repository, home and `claude` on PATH, set before the server's modules are imported. The fake one logs its
// agent, model and messages, sets the card's status as the `by_agent` sentence says, and ends its turn half a second
// later: well, or with an error when the message says "fail".
const before = {cwd: process.cwd(), home: process.env.HOME, path: process.env.PATH};
const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-auto-")));
const root = path.join(base, "project");
const log = path.join(base, "claude.log");
const card = path.join(root, "job/JOB-001-x.md");
for (const dir of [path.join(root, "job"), path.join(base, "home/.claude/agents"), path.join(base, "bin")]) {
  mkdirSync(dir, {recursive: true});
}
// The stages' agents, at the user level: an agent found nowhere never starts by itself.
for (const name of ["dev", "qa"]) {
  writeFileSync(path.join(base, `home/.claude/agents/${name}.md`), `---\nname: ${name}\ndescription: d\n---\n`);
}
writeFileSync(path.join(base, "bin/claude"), `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
const note = (what) => fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify(what) + "\\n");
const say = (what) => process.stdout.write(JSON.stringify(what) + "\\n");
note({agent: args.includes("--agent") ? args[args.indexOf("--agent") + 1] : null, model: args[args.indexOf("--model") + 1]});
require("node:readline").createInterface({input: process.stdin}).on("line", (line) => {
  const text = JSON.parse(line).message.content;
  note({text});
  say({type: "system", subtype: "init"});
  // After the panel's own move of the start: a real turn takes far longer than that.
  setTimeout(() => {
    const to = /field to \`(\\w+)\`/.exec(text);
    if (to) fs.writeFileSync(${JSON.stringify(card)}, fs.readFileSync(${JSON.stringify(card)}, "utf8").replace(/status: .*/, "status: " + to[1]));
    say(text.startsWith("fail") ? {type: "result", subtype: "error_during_execution", is_error: true} : {type: "result", subtype: "success", is_error: false});
  }, 500);
});
`, {mode: 0o755});
process.chdir(root);
process.env.HOME = path.join(base, "home");
process.env.PATH = `${path.join(base, "bin")}${path.delimiter}${before.path}`;

const git = (...args: string[]): void => void execFileSync("git", args, {cwd: root});
writeFileSync(path.join(root, "job/schema.yaml"), "type: object\nproperties: {title: {type: string}, status: {enum: [doing, review]}, qa: {enum: [passed, failed]}}\n");
writeFileSync(path.join(root, "job/index.yaml"), "title: Jobs\nprefix: JOB\nwork: {field: status, send_back: {review: doing}, "
  + "by_agent: {doing: review, review: doing}, agents: {doing: dev, review: qa}, auto: [review, doing]}\n");
const status = (): string => /status: (.*)/.exec(readFileSync(card, "utf8"))![1];
const inReview = (): void => writeFileSync(card, "---\ntitle: X\nstatus: review\n---\n");
inReview();
git("init", "-q", "-b", "main");
git("add", ".");
git("-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-qm", "first");

const {openWorktree} = await import("../server/work/open");
const {sendBack} = await import("../server/work/send-back");
const {requireWorktree} = await import("../server/work/card");
const {livePanelSessions, panelSettings, panelState, stopSession} = await import("../server/sessions/manager");

const session: SessionSettings = {configDir: "~/.claude", model: "haiku", agent: null, permissionMode: "auto", effort: null};
const back = async (message: string) => sendBack("JOB-001", {target: null, message, session}, "http://127.0.0.1:1");
const logged = (): Record<string, unknown>[] => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>) : []);
const starts = (): Record<string, unknown>[] => logged().filter((line) => "agent" in line);
// Past the 2 s the panel waits after a turn before it looks at the card.
const settled = (): Promise<void> => sleep(3000);

beforeAll(async () => {
  await openWorktree("JOB-001");
});
afterAll(() => {
  livePanelSessions().forEach((state) => stopSession(state.sessionId));
  process.chdir(before.cwd);
  Object.assign(process.env, {HOME: before.home, PATH: before.path});
  rmSync(base, {recursive: true, force: true});
});

describe("a stage's agent starting by itself", () => {
  it("starts the next stage's agent once, on the same settings, and waits for the human at a stage the chain had", {timeout: 20_000}, async () => {
    writeFileSync(card, "---\ntitle: X\nstatus: review\nqa: failed\n---\n");
    const {sessionId: first} = await back("fix\nWhen your work is done, set the card's `status` field to `review`.");
    await vi.waitFor(() => expect(starts()).toHaveLength(2), {timeout: 10_000});
    expect(starts()).toEqual([{agent: null, model: "haiku"}, {agent: "qa", model: "haiku"}]);
    await vi.waitFor(() => expect(logged().at(-1)).toEqual({text: `Do the work on card JOB-001: ${root}/job/JOB-001-x.md\nWhen your work is done, set the card's \`status\` field to \`doing\`.`}), {timeout: 10_000});
    await vi.waitFor(() => expect(status()).toBe("doing"), {timeout: 10_000});
    await settled();
    expect(starts()).toHaveLength(2);
    // The QA agent's start emptied the old result.
    expect(readFileSync(card, "utf8")).toContain("qa: failed → — · QA started");
    expect(readFileSync(card, "utf8")).not.toMatch(/^qa:/m);
    expect(panelState(first)?.liveness).toBe("inactive");
  });

  it("starts nothing after a turn that ended with an error", {timeout: 20_000}, async () => {
    inReview();
    await back("fail\nWhen your work is done, set the card's `status` field to `review`.");
    await vi.waitFor(() => expect(status()).toBe("review"), {timeout: 10_000});
    await settled();
    expect(starts()).toHaveLength(3);
  });

  it("leaves a line on the card when the stage's agent is nowhere, and starts nothing", {timeout: 20_000}, async () => {
    writeFileSync(path.join(root, "job/index.yaml"), "title: Jobs\nprefix: JOB\nwork: {field: status, send_back: {review: doing}, "
      + "by_agent: {doing: review}, agents: {doing: dev, review: ghost}, auto: [review]}\n");
    inReview();
    await back("fix\nWhen your work is done, set the card's `status` field to `review`.");
    await vi.waitFor(() => expect(readFileSync(card, "utf8")).toMatch(/- panel: auto-start: the agent ghost of stage review is not in the worktree's \.claude\/agents/), {timeout: 10_000});
    expect(starts()).toHaveLength(4);
  });

  it("starts each stage's agent on its own model, else on the one the chain began with, not the last stage's", {timeout: 30_000}, async () => {
    writeFileSync(path.join(root, "job/schema.yaml"), "type: object\nproperties: {title: {type: string}, status: {enum: [doing, review, check]}}\n");
    writeFileSync(path.join(root, "job/index.yaml"), "title: Jobs\nprefix: JOB\nwork: {field: status, send_back: {review: doing}, "
      + "by_agent: {doing: review, review: check}, agents: {doing: dev, review: qa, check: dev}, auto: [review, check]}\n");
    // The worktree's own file counts, not the user's of the same name.
    const {worktree} = await requireWorktree("JOB-001");
    mkdirSync(path.join(worktree.path, ".claude/agents"), {recursive: true});
    writeFileSync(path.join(worktree.path, ".claude/agents/qa.md"), "---\nname: qa\nmodel: sonnet\n---\n");
    writeFileSync(path.join(base, "home/.claude/agents/qa.md"), "---\nname: qa\nmodel: fable\n---\n");
    writeFileSync(path.join(base, "home/.claude/agents/dev.md"), "---\nname: dev\nmodel: inherit\n---\n");
    inReview();
    const {sessionId} = await sendBack("JOB-001", {target: null, message: "fix\nWhen your work is done, set the card's `status` field to `review`.",
      session: {...session, model: "opus", permissionMode: "plan", effort: "low"}}, "http://127.0.0.1:1");
    await vi.waitFor(() => expect(starts()).toHaveLength(7), {timeout: 20_000});
    expect(starts().slice(4)).toEqual([{agent: null, model: "opus"}, {agent: "qa", model: "sonnet"}, {agent: "dev", model: "opus"}]);
    const last = livePanelSessions().find((state) => state.sessionId !== sessionId && state.liveness !== "inactive")!;
    expect(panelSettings(last.sessionId)).toEqual({configDir: "~/.claude", model: "opus", agent: "dev", permissionMode: "plan", effort: "low"});
  });
});

describe("an agent's model", () => {
  it("counts only when the panel offers it", () => {
    expect(["sonnet", "claude-sonnet-4-5", null].map((model) => agentModel({name: "qa", model}))).toEqual(["sonnet", null, null]);
    expect(agentModel(undefined)).toBeNull();
  });
});
