import {serve} from "@hono/node-server";
import {execFileSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {once} from "node:events";
import {createServer, type AddressInfo} from "node:net";
import {tmpdir} from "node:os";
import path from "node:path";
import {setTimeout as sleep} from "node:timers/promises";
import {afterAll, afterEach, beforeEach, expect, it, vi} from "vitest";
import {workEn} from "../web/src/i18n/work.en";
import {workTr} from "../web/src/i18n/work.tr";

// `work start` against a real panel server: a throwaway repository, home and `claude` on PATH, set before the server's modules
// are imported. The fake one logs its arguments and first message; it breaks the card's frontmatter first when `break` exists.
// Over 100 lines: every case needs this one set-up, and the modules read it only once.
const before = {cwd: process.cwd(), home: process.env.HOME, path: process.env.PATH, claudecode: process.env.CLAUDECODE, session: process.env.CLAUDE_CODE_SESSION_ID};
const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-cli-")));
const root = path.join(base, "project");
const home = path.join(base, "home");
const log = path.join(base, "claude.log");
const card = path.join(root, "job/JOB-001-x.md");
for (const dir of [path.join(root, "job"), path.join(root, ".claude/agents"), path.join(home, ".claude"), path.join(base, "bin")]) {
  mkdirSync(dir, {recursive: true});
}
writeFileSync(path.join(base, "bin/claude"), `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
const value = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : null);
require("node:readline").createInterface({input: process.stdin}).on("line", (line) => {
  fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify({id: value("--session-id"), agent: value("--agent"), model: value("--model"),
    mode: value("--permission-mode"), effort: value("--effort"), account: process.env.CLAUDE_CONFIG_DIR ?? null, cwd: process.cwd(),
    text: JSON.parse(line).message.content}) + "\\n");
  if (fs.existsSync(${JSON.stringify(path.join(base, "break"))})) fs.writeFileSync(${JSON.stringify(card)}, "---\\ntitle: [\\n---\\n");
  console.log(JSON.stringify({type: "system", subtype: "init"}));
  console.log(JSON.stringify({type: "result", subtype: "success", is_error: false}));
});
`, {mode: 0o755});
process.chdir(root);
process.env.HOME = home;
process.env.PATH = `${path.join(base, "bin")}${path.delimiter}${before.path}`;

const git = (...args: string[]): void => void execFileSync("git", args, {cwd: root});
const todo = "---\ntitle: X\nstatus: todo\n---\n";
writeFileSync(path.join(root, "job/schema.yaml"), "type: object\nproperties: {title: {type: string}, status: {enum: [todo, doing, review]}}\n");
writeFileSync(path.join(root, "job/index.yaml"), "title: Jobs\nprefix: JOB\nwork: {field: status, start: {todo: doing}, by_agent: {doing: review}, agents: {doing: dev}}\n");
writeFileSync(path.join(root, ".claude/agents/dev.md"), "---\nname: dev\nmodel: sonnet\n---\n");
writeFileSync(card, todo);
git("init", "-q", "-b", "main");
git("add", ".");
git("-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-qm", "first");

const {transcriptsDir} = await import("../server/claude/config");
const {createApp} = await import("../server/app");
const {accountName, workStartCommand} = await import("../server/commands/work-start");
const {PANELS_DIR, registerPanel} = await import("../server/panels");
const {livePanelSessions, stopSession} = await import("../server/sessions/manager");
const {isAgentStarted} = await import("../server/sessions/source");

const freePort = async (): Promise<number> => {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const {port} = probe.address() as AddressInfo;
  probe.close();
  await once(probe, "close");
  return port;
};
const servers: ReturnType<typeof serve>[] = [];
const openPanel = async (): Promise<number> => {
  const port = await freePort();
  await new Promise<void>((resolve) => { servers.push(serve({fetch: createApp(port).fetch, hostname: "127.0.0.1", port}, () => resolve())); });
  await registerPanel(PANELS_DIR, {name: "project", root, port});
  return port;
};
const tellLanguage = async (port: number, language: string): Promise<void> => {
  const response = await fetch(`http://127.0.0.1:${port}/api/language`,
    {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({language})});
  expect(response.status).toBe(200);
};
const logged = (): Record<string, unknown>[] => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>) : []);

let out: string[] = [];
let err: string[] = [];
beforeEach(() => {
  delete process.env.CLAUDECODE;
  delete process.env.CLAUDE_CODE_SESSION_ID;
  [out, err] = [[], []];
  vi.spyOn(console, "log").mockImplementation((line: string) => void out.push(line));
  vi.spyOn(console, "error").mockImplementation((line: string) => void err.push(line));
  writeFileSync(card, todo);
  rmSync(log, {force: true});
});
afterEach(async () => {
  vi.restoreAllMocks();
  livePanelSessions().forEach((state) => stopSession(state.sessionId));
  await vi.waitFor(() => expect(livePanelSessions()).toEqual([]));
  servers.splice(0).forEach((server) => server.close());
  for (const extra of [PANELS_DIR, path.join(root, ".orange-factory/cache/panel-language"), path.join(home, ".claude-two"), path.join(base, "break")]) {
    rmSync(extra, {recursive: true, force: true});
  }
});
afterAll(() => {
  process.chdir(before.cwd);
  Object.assign(process.env, {HOME: before.home, PATH: before.path}, before.claudecode === undefined ? {} : {CLAUDECODE: before.claudecode},
    before.session === undefined ? {} : {CLAUDE_CODE_SESSION_ID: before.session});
  rmSync(base, {recursive: true, force: true});
});

it("starts the card as the untouched dialog would and prints only the session id", async () => {
  await openPanel();
  expect(await workStartCommand("JOB-001", null)).toBe(0);
  const [started] = logged();
  expect(started).toMatchObject({agent: "dev", model: "sonnet", mode: "auto", effort: null, account: null,
    text: `Do the work on card JOB-001: ${card}\nWhen your work is done, set the card's \`status\` field to \`review\`.`});
  expect(started.cwd).toMatch(/\.orange-factory\/worktrees\/project-\w+\/JOB-001$/);
  expect(out).toEqual([started.id]);
  expect(readFileSync(card, "utf8")).toMatch(/status: doing\n---\n\n- panel: todo → doing · work\.start · /);
});

it("sends the dialog's message in the panel's language, the last one chosen", async () => {
  const port = await openPanel();
  const dialogs = {tr: workTr, en: workEn};
  for (const language of ["tr", "en"] as const) {
    await tellLanguage(port, language);
    writeFileSync(card, todo);
    expect(await workStartCommand("JOB-001", null), err.join("\n")).toBe(0);
    const t = dialogs[language];
    expect(logged().at(-1)?.text).toBe(`${t.workPrompt("JOB-001", card)}\n${t.byAgentPrompt("status", "review")}`);
    livePanelSessions().forEach((state) => stopSession(state.sessionId));
    await vi.waitFor(() => expect(livePanelSessions()).toEqual([]));
  }
  expect(logged().map(({text}) => String(text).split(":")[0])).toEqual(["JOB-001 kartındaki işi yap", "Do the work on card JOB-001"]);
});

it("refuses a language it has no message for and keeps the one it knows", async () => {
  const port = await openPanel();
  await tellLanguage(port, "tr");
  const response = await fetch(`http://127.0.0.1:${port}/api/language`,
    {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({language: "de"})});
  expect(response.status).toBe(400);
  expect(readFileSync(path.join(root, ".orange-factory/cache/panel-language"), "utf8")).toBe("tr");
});

it("opens one session for two commands on a card, at once or one after the other", async () => {
  await openPanel();
  const codes = await Promise.all([workStartCommand("JOB-001", null), workStartCommand("JOB-001", null)]);
  expect(codes.sort()).toEqual([0, 1]);
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain("a worktree runs one session at a time");
  expect(out).toHaveLength(1);
  expect(logged()).toHaveLength(1);
});

it("says apart that no panel is open, that two are, and that one does not answer", async () => {
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain(`no panel is open for ${root}`);
  const ports = [await openPanel(), await openPanel()].sort((a, b) => a - b);
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain(`2 panels are open for ${root} (ports ${ports.join(", ")})`);
  servers.pop()!.close();
  // Its port taken by something that never answers: that may be a panel too.
  const silent = createServer().listen(0, "127.0.0.1");
  await once(silent, "listening");
  const {port} = silent.address() as AddressInfo;
  await registerPanel(PANELS_DIR, {name: "project", root, port});
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain(`cannot reach a panel of ${root} (port ${port}: no answer in 1000 ms)`);
  silent.close();
  expect(logged()).toEqual([]);
});

it("lists the accounts when there are several, and starts on the one named", async () => {
  mkdirSync(path.join(home, ".claude-two"));
  writeFileSync(path.join(home, ".claude-two/.claude.json"), "{}");
  await openPanel();
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain("--account: ~/.claude, ~/.claude-two");
  expect(await workStartCommand("JOB-001", "~/.claude-none")).toBe(1);
  expect(logged()).toEqual([]);
  // As the shell hands `~/.claude-two/` over.
  expect(await workStartCommand("JOB-001", `${home}/.claude-two/`)).toBe(0);
  expect(logged()[0].account).toBe(path.join(home, ".claude-two"));
  expect(accountName("~/.claude", home)).toBe("~/.claude");
});

it("prints the session id and the error when the card could not be moved", async () => {
  writeFileSync(path.join(base, "break"), "");
  await openPanel();
  expect(await workStartCommand("JOB-001", null)).toBe(0);
  expect(out).toEqual([logged()[0].id]);
  expect(err.at(-1)).toMatch(/started, but JOB-001 was not updated: .*frontmatter/);
});

it("starts without an agent, on the default model, a card whose stage has none, and leaves it in place", async () => {
  writeFileSync(card, todo.replace("todo", "review"));
  await openPanel();
  expect(await workStartCommand("JOB-001", null)).toBe(0);
  // The last session's agent is asked for first (next test); the fake `claude` leaves no transcript, so there is none.
  expect(logged()[0]).toMatchObject({agent: null, model: "opus", text: `Do the work on card JOB-001: ${card}`});
  expect(readFileSync(card, "utf8")).toBe(todo.replace("todo", "review"));
});

it("starts as the last session's agent when the stage has none", async () => {
  writeFileSync(card, todo.replace("todo", "review"));
  await openPanel();
  expect(await workStartCommand("JOB-001", null)).toBe(0);
  const transcripts = transcriptsDir("~/.claude", String(logged()[0].cwd));
  livePanelSessions().forEach((state) => stopSession(state.sessionId));
  await vi.waitFor(() => expect(livePanelSessions()).toEqual([]));
  mkdirSync(transcripts, {recursive: true});
  writeFileSync(path.join(transcripts, "11111111-1111-4111-8111-111111111111.jsonl"),
    `${JSON.stringify({type: "agent-setting", agentSetting: "dev", sessionId: "11111111-1111-4111-8111-111111111111"})}\n`);
  expect(await workStartCommand("JOB-001", null)).toBe(0);
  expect(logged()[1]).toMatchObject({agent: "dev", model: "sonnet"});
  rmSync(transcripts, {recursive: true});
});

it("counts one panel once when an entry under the old file name (no port in it) names the same port", async () => {
  const port = await openPanel();
  writeFileSync(path.join(PANELS_DIR, "project-old.json"), JSON.stringify({name: "project", root, port}));
  expect(await workStartCommand("JOB-001", null), err.join("\n")).toBe(0);
});

it("passes on the panel's refusal of a card it does not have", async () => {
  await openPanel();
  expect(await workStartCommand("JOB-404", null)).toBe(1);
  expect(err.at(-1)).toBe("orange-factory: no card JOB-404");
});

const CALLER = "22222222-2222-4222-8222-222222222222";
const asAgent = (sessionId: string): void => void Object.assign(process.env, {CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: sessionId});

it("starts for an agent, says so on the card, and refuses the session it started", async () => {
  await openPanel();
  asAgent(CALLER);
  expect(await workStartCommand("JOB-001", null), err.join("\n")).toBe(0);
  const text = readFileSync(card, "utf8");
  expect(text).toMatch(new RegExp(`- panel: todo → doing · work\\.start · .*\n- panel: started by an agent \\(session ${CALLER}\\) · `));
  livePanelSessions().forEach((state) => stopSession(state.sessionId));
  await vi.waitFor(() => expect(livePanelSessions()).toEqual([]));
  asAgent(out[0]);
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain(`an agent started this session (${out[0]}), so it may not start other work`);
  expect(readFileSync(card, "utf8")).toBe(text);
  expect(logged()).toHaveLength(1);
});

it("refuses an agent whose session it cannot tell", async () => {
  await openPanel();
  process.env.CLAUDECODE = "1";
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain("CLAUDE_CODE_SESSION_ID is not set");
  asAgent("../x");
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain("not a session id: ../x");
  expect(logged()).toEqual([]);
});

it("goes on to the next stage by itself, and after an agent's start no session of the chain may start work", {timeout: 30_000}, async () => {
  const index = path.join(root, "job/index.yaml");
  const flow = readFileSync(index, "utf8");
  writeFileSync(index, flow.replace("agents: {doing: dev}", "agents: {doing: dev, review: dev}, auto: [doing, review]"));
  const inStage = (stage: string): void => writeFileSync(card, todo.replace("todo", stage));
  const nextStarts = async (count: number): Promise<void> => vi.waitFor(() => expect(logged()).toHaveLength(count), {timeout: 10_000});
  const ids = (): string[] => logged().map(({id}) => String(id));
  await tellLanguage(await openPanel(), "tr");
  asAgent(CALLER);
  expect(await workStartCommand("JOB-001", null)).toBe(0);
  inStage("review");
  await nextStarts(2);
  const text = readFileSync(card, "utf8");
  asAgent(ids()[1]);
  expect(await workStartCommand("JOB-001", null)).toBe(1);
  expect(err.at(-1)).toContain(`an agent started this session (${ids()[1]}), so it may not start other work`);
  expect(readFileSync(card, "utf8")).toBe(text);
  // Sent back by the reviewing agent: the chain has had `doing`. Past the 2 s the panel waits after a turn before it looks at the card.
  inStage("doing");
  await sleep(3000);
  expect(logged()).toHaveLength(2);
  livePanelSessions().forEach((state) => stopSession(state.sessionId));
  await vi.waitFor(() => expect(livePanelSessions()).toEqual([]));
  delete process.env.CLAUDECODE;
  writeFileSync(card, todo);
  expect(await workStartCommand("JOB-001", null)).toBe(0);
  expect(readFileSync(card, "utf8")).not.toContain("started by an agent");
  inStage("review");
  await nextStarts(4);
  expect(ids().map(isAgentStarted)).toEqual([true, true, false, false]);
  // The panel is Turkish; the automatic flow still writes English.
  expect(logged().map(({text: message}) => String(message).split(":")[0]))
    .toEqual(["JOB-001 kartındaki işi yap", "Do the work on card JOB-001", "JOB-001 kartındaki işi yap", "Do the work on card JOB-001"]);
  writeFileSync(index, flow);
});
