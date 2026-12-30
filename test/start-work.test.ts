import {execFileSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {setTimeout as sleep} from "node:timers/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, beforeEach, expect, it, vi} from "vitest";
import type {StartWorkRequest} from "../shared/work";

// A throwaway repository, home and `claude` on PATH, set before the server's modules are imported. The fake one logs its
// agent and ends each turn at once; it exits instead of starting when its model is "opus".
// Over 100 lines: every case needs this one set-up, and the modules read it only once.
const before = {cwd: process.cwd(), home: process.env.HOME, path: process.env.PATH};
const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-start-")));
const root = path.join(base, "project");
const log = path.join(base, "claude.log");
const card = path.join(root, "job/JOB-001-x.md");
for (const dir of [path.join(root, "job"), path.join(base, "home/.claude/agents"), path.join(base, "bin")]) {
  mkdirSync(dir, {recursive: true});
}
writeFileSync(path.join(base, "bin/claude"), `#!${process.execPath}
const args = process.argv.slice(2);
if (args[args.indexOf("--model") + 1] === "opus") { process.exit(1); }
require("node:fs").appendFileSync(${JSON.stringify(log)}, "start\\n");
require("node:readline").createInterface({input: process.stdin}).on("line", () => {
  console.log(JSON.stringify({type: "system", subtype: "init"}));
  console.log(JSON.stringify({type: "result", subtype: "success", is_error: false}));
});
`, {mode: 0o755});
writeFileSync(path.join(base, "home/.claude/agents/qa.md"), "---\nname: qa\ndescription: d\n---\n");
process.chdir(root);
process.env.HOME = path.join(base, "home");
process.env.PATH = `${path.join(base, "bin")}${path.delimiter}${before.path}`;

const git = (...args: string[]): void => void execFileSync("git", args, {cwd: root});
const text = "---\ntitle: X\nstatus: doing\n---\n";
writeFileSync(path.join(root, "job/schema.yaml"), "type: object\nproperties: {title: {type: string}, status: {enum: [todo, doing, review]}, qa: {enum: [passed, failed]}}\n");
writeFileSync(path.join(root, "job/index.yaml"), "title: Jobs\nprefix: JOB\nwork: {field: status, start: {todo: doing}, agents: {review: qa}, auto: [review]}\n");
writeFileSync(card, text);
git("init", "-q", "-b", "main");
git("add", ".");
git("-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-qm", "first");

const {applyStage} = await import("../server/cards/work");
const {requireCard} = await import("../server/work/card");
const {startWork} = await import("../server/work/start");
const {livePanelSessions, panelState, stopSession} = await import("../server/sessions/manager");

const start = (move: StartWorkRequest["move"], model: "haiku" | "opus") => startWork("JOB-001",
  {place: "worktree", move, prompt: "go", session: {configDir: "~/.claude", model, agent: null, permissionMode: "auto", effort: null}}, null, "http://127.0.0.1:1");
const starts = (): number => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").length : 0);

beforeEach(() => writeFileSync(card, text));
afterAll(() => {
  livePanelSessions().forEach((state) => stopSession(state.sessionId));
  process.chdir(before.cwd);
  Object.assign(process.env, {HOME: before.home, PATH: before.path});
  rmSync(base, {recursive: true, force: true});
});

it("refuses a stage the class does not have before anything is opened", async () => {
  await expect(start({to: "nowhere"}, "haiku")).rejects.toMatchObject({status: 400});
  expect(starts()).toBe(0);
});

it("leaves the card in place when the session does not start", async () => {
  await expect(start({to: "review"}, "opus")).rejects.toThrow();
  expect(readFileSync(card, "utf8")).toBe(text);
});

it("moves the card to a stage that is not a work.start move, and closes the last stage's waiting session", async () => {
  const first = await start({to: "review"}, "haiku");
  expect(first.cardError).toBeNull();
  expect(readFileSync(card, "utf8")).toMatch(/status: review\n---\n\n- panel: doing → review · kanban · /);
  await vi.waitFor(() => expect(panelState(first.sessionId)?.liveness).toBe("panel_idle"));
  const second = await start({to: "todo"}, "haiku");
  expect(second.cardError).toBeNull();
  expect(readFileSync(card, "utf8")).toContain("status: todo");
  expect(panelState(first.sessionId)?.liveness).toBe("inactive");
  expect(starts()).toBe(2);
});

it("still makes the class's work.start move for a start from the card's page, and none when the box is off", async () => {
  // Unlike a drop, this start closes no open session of the worktree: it is refused while there is one.
  const closeAll = async (): Promise<void> => {
    livePanelSessions().forEach((state) => stopSession(state.sessionId));
    await vi.waitFor(() => expect(livePanelSessions()).toEqual([]));
  };
  writeFileSync(card, text.replace("doing", "todo"));
  await closeAll();
  await start(null, "haiku");
  expect(readFileSync(card, "utf8")).toBe(text.replace("doing", "todo"));
  await closeAll();
  await start("start", "haiku");
  expect(readFileSync(card, "utf8")).toMatch(/status: doing\n---\n\n- panel: todo → doing · work\.start · /);
});

it("begins the chain at the stage dropped on: its agent does not start again by itself", {timeout: 10_000}, async () => {
  const had = starts();
  await start({to: "review"}, "haiku");
  // Past the 2 s the panel waits after a turn before it looks at the card.
  await sleep(3000);
  expect(starts()).toBe(had + 1);
});

it("does not overwrite a status that changed meanwhile, and says so", async () => {
  const {cls} = await requireCard("JOB-001");
  await expect(applyStage(cls, "job/JOB-001-x.md", "todo", "review")).rejects.toMatchObject({status: 409});
  expect(readFileSync(card, "utf8")).toBe(text);
});

it("empties the old QA result when the human starts the QA agent on the card", async () => {
  writeFileSync(card, text.replace("doing\n", "doing\nqa: failed\n"));
  const {cardError} = await startWork("JOB-001",
    {place: "main", move: null, prompt: "go", session: {configDir: "~/.claude", model: "haiku", agent: "qa", permissionMode: "auto", effort: null}}, null, "http://127.0.0.1:1");
  expect(cardError).toBeNull();
  expect(readFileSync(card, "utf8")).not.toMatch(/^qa:/m);
  expect(readFileSync(card, "utf8")).toContain("qa: failed → — · QA started");
});
