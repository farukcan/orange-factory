import {EventEmitter} from "node:events";
import {mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {PassThrough} from "node:stream";
import {afterAll, beforeEach, describe, expect, it, vi} from "vitest";
import type {SessionSummary, TurnResult} from "../shared/sessions";
import type {PanelProcess} from "../server/sessions/panel-process";

// ROOT is process.cwd() at import: a throwaway project, imported after the chdir. Past 100 lines on purpose: every way
// the badge could be wrong is checked on one transcript.
const panel = vi.hoisted(() => ({turn: "done" as TurnResult | "running" | null, endedAt: null as number | null}));
vi.mock("../server/sessions/manager", () => ({panelTurn: () => panel.turn, panelEndedAt: () => panel.endedAt}));
const before = process.cwd();
const root = realpathSync(mkdtempSync(path.join(tmpdir(), "of-turn-")));
process.chdir(root);
const {turnOver} = await import("../server/work/turn");
const {createPermission, dropSession} = await import("../server/sessions/permissions");
const {sessionNames} = await import("../server/transcripts/title");
const {watchProcess} = await import("../server/sessions/panel-process");

afterAll(() => {
  process.chdir(before);
  rmSync(root, {recursive: true, force: true});
});

const ID = "11111111-2222-3333-4444-555555555555";
const transcript = path.join(root, `${ID}.jsonl`);
const subagents = path.join(root, ID, "subagents");
const session = {sessionId: ID, liveness: "panel_idle", worktree: null, lastActivityAt: "2026-01-01T00:00:00.000Z"} as unknown as SessionSummary;

const call = (id: string, name: string, file: string): string =>
  `${JSON.stringify({type: "assistant", message: {content: [{type: "tool_use", id, name, input: {file_path: file}}]}})}\n`;
const result = (id: string, isError: boolean): string =>
  `${JSON.stringify({type: "user", message: {content: [{type: "tool_result", tool_use_id: id, is_error: isError, content: "x"}]}})}\n`;
const edit = (id: string, file: string): string => call(id, "Edit", file) + result(id, false);
const inRoot = (name: string): string => path.join(root, name);

const subagent = (meta: object): void => {
  mkdirSync(subagents, {recursive: true});
  writeFileSync(path.join(subagents, "agent-abcdef123456.meta.json"), JSON.stringify({agentType: "qa", description: "d", toolUseId: "t", ...meta}));
  writeFileSync(path.join(subagents, "agent-abcdef123456.jsonl"), edit("s1", inRoot("sub.ts")));
};

beforeEach(() => {
  panel.turn = "done";
  panel.endedAt = null;
  rmSync(path.join(root, ID), {recursive: true, force: true});
  writeFileSync(transcript, edit("1", inRoot("a.ts")) + edit("2", inRoot("a.ts")) + edit("3", inRoot("b.ts")));
});

describe("turn over", () => {
  it("counts each file the session edited in the project once", async () => {
    expect(await turnOver(session, transcript)).toEqual({state: "done", files: 2});
    panel.turn = "stopped";
    expect(await turnOver(session, transcript)).toEqual({state: "stopped", files: 2});
    panel.turn = "error";
    expect(await turnOver(session, transcript)).toEqual({state: "error", files: 2});
  });

  it("is not over while a turn runs, also after a new message", async () => {
    panel.turn = "running";
    expect(await turnOver(session, transcript)).toBeNull();
  });

  it("is not over with nothing changed: no edit, a refused one, one outside the project, one still running", async () => {
    const other = path.join(root, "nothing.jsonl");
    writeFileSync(other, call("1", "Read", inRoot("a.ts")) + result("1", false) + call("2", "Write", inRoot("a.ts")) + result("2", true)
      + edit("3", "/elsewhere/memory.md") + call("4", "Edit", inRoot("b.ts")));
    expect(await turnOver(session, other)).toBeNull();
  });

  it("is not over while a subagent works, and counts its files once it ended", async () => {
    subagent({});
    expect(await turnOver(session, transcript)).toBeNull();
    subagent({finished: true});
    expect(await turnOver(session, transcript)).toEqual({state: "done", files: 3});
  });

  it("is not over while a permission prompt waits", async () => {
    createPermission(ID, "Bash", {command: "ls"});
    expect(await turnOver(session, transcript)).toBeNull();
    dropSession(ID);
    expect(await turnOver(session, transcript)).not.toBeNull();
  });

  it("forgets the panel's last turn once a terminal goes on with the session", async () => {
    panel.endedAt = Date.parse(session.lastActivityAt);
    expect(await turnOver({...session, liveness: "inactive"}, transcript)).toEqual({state: "done", files: 2});
    expect(await turnOver({...session, liveness: "terminal_active"}, transcript)).toBeNull();
    panel.endedAt -= 1;
    expect(await turnOver({...session, liveness: "inactive"}, transcript)).toBeNull();
  });

  it("says nothing of a main-folder session from before the panel restarted", async () => {
    panel.turn = null;
    expect(await turnOver({...session, liveness: "inactive"}, transcript)).toBeNull();
  });

  it("is unknown, not an error, when git cannot read the worktree", async () => {
    const worktree = {path: inRoot("gone"), branch: "of/JOB-001", cardId: "JOB-001", base: "main", present: true};
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(await turnOver({...session, worktree}, transcript)).toEqual({state: "unknown", files: null});
  });
});

describe("agent name", () => {
  it("is the last one the session ran as", async () => {
    const file = path.join(root, "names.jsonl");
    const setting = (agentSetting: string): string => `${JSON.stringify({type: "agent-setting", agentSetting, sessionId: ID})}\n`;
    writeFileSync(file, setting("developer") + setting("qa"));
    expect((await sessionNames(file)).agent).toBe("qa");
    expect((await sessionNames(transcript)).agent).toBeNull();
  });
});

describe("how a turn ended", () => {
  const read = async (lines: object[], stopping: boolean): Promise<{proc: PanelProcess; child: EventEmitter}> => {
    const child = Object.assign(new EventEmitter(), {stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough()});
    const proc = {sessionId: ID, child, liveness: "panel_running", endedAt: null, exitInfo: null, stderrTail: [], waiters: new Map(),
      turn: null, stopping, started: false, startWaiters: [], backgroundTasks: [], monitors: new Set(), onTurnDone: vi.fn()} as unknown as PanelProcess;
    watchProcess(proc);
    lines.forEach((line) => child.stdout.write(`${JSON.stringify(line)}\n`));
    child.stdout.end();
    await new Promise((resolve) => setTimeout(resolve, 10));
    return {proc, child};
  };
  const ended = async (lines: object[], stopping: boolean): Promise<TurnResult | null> => {
    const {proc, child} = await read(lines, stopping);
    child.emit("close", 0, null);
    return proc.turn;
  };

  it("runs again when Claude Code starts a turn by itself, not when a background subagent speaks", async () => {
    const [init, done] = [{type: "system", subtype: "init"}, {type: "result", subtype: "success", is_error: false}];
    const speaks = {type: "assistant", parent_tool_use_id: "toolu_1", message: {content: []}};
    expect((await read([init, done, speaks], false)).proc).toMatchObject({turn: "done", liveness: "panel_idle"});
    expect((await read([init, done, speaks, init], false)).proc).toMatchObject({turn: null, liveness: "panel_running"});
    expect((await read([init, done, init, done], false)).proc).toMatchObject({turn: "done", liveness: "panel_idle"});
  });

  it("reports a turn as done only when it ended well with nothing left in the background", async () => {
    const done = {type: "result", subtype: "success", is_error: false};
    const tasks = (...running: string[]): object => ({type: "system", subtype: "background_tasks_changed", tasks: running.map((task) => ({task_id: task}))});
    const reports = async (...lines: object[]): Promise<number> => vi.mocked((await read(lines, false)).proc.onTurnDone).mock.calls.length;
    expect(await reports(done)).toBe(1);
    expect(await reports({...done, is_error: true})).toBe(0);
    expect(await reports({...done, terminal_reason: "aborted_tools"})).toBe(0);
    expect(await reports(tasks("sleep"), done)).toBe(0);
    expect(await reports(tasks("sleep"), done, tasks(), {type: "system", subtype: "init"}, done)).toBe(1);
  });

  it("tells done, interrupted and failed apart, and keeps it once the process ends", async () => {
    expect(await ended([{type: "result", subtype: "success", is_error: false}], true)).toBe("done");
    expect(await ended([{type: "result", subtype: "error_during_execution", is_error: true, terminal_reason: "aborted_streaming"}], false)).toBe("stopped");
    expect(await ended([{type: "result", subtype: "error_max_turns", is_error: true}], false)).toBe("error");
    expect(await ended([{type: "system", subtype: "init"}], true)).toBe("stopped");
    expect(await ended([{type: "system", subtype: "init"}], false)).toBe("error");
  });
});
