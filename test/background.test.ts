import {EventEmitter} from "node:events";
import {appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {PassThrough} from "node:stream";
import {afterAll, beforeEach, describe, expect, it, vi} from "vitest";
import {panelBackground, terminalBackground} from "../server/sessions/background";
import {watchProcess, type PanelProcess} from "../server/sessions/panel-process";

const ID = "11111111-2222-3333-4444-555555555555";
const home = mkdtempSync(path.join(tmpdir(), "of-background-"));
vi.stubEnv("HOME", home);
afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(home, {recursive: true, force: true});
});

describe("a panel session's background tasks", () => {
  // Recorded from Claude Code 2.1.357: a shell, a Monitor and a subagent started, then each ended.
  const recorded = readFileSync(new URL("fixtures/background-tasks.jsonl", import.meta.url), "utf8").trim().split("\n");

  it("tells a Monitor from a shell, leaves subagents out of the rows but not out of the count, and empties", async () => {
    const child = Object.assign(new EventEmitter(), {stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough()});
    const proc = {child, backgroundTasks: [], monitors: new Set()} as unknown as PanelProcess;
    watchProcess(proc);
    const seen: [number, string[]][] = [];
    for (const line of recorded) {
      child.stdout.write(`${line}\n`);
      await new Promise((resolve) => setTimeout(resolve, 5));
      seen.push([proc.backgroundTasks.length, panelBackground(proc.backgroundTasks, proc.monitors).map((task) => `${task.kind}: ${task.label}`)]);
    }
    const [shell, monitor] = ["shell: Sleep probe", "monitor: Tick probe"];
    expect(seen).toContainEqual([3, [shell, monitor]]);
    expect(seen.slice(-3)).toEqual([[2, [shell, monitor]], [1, [shell]], [0, []]]);
  });
});

describe("a terminal session's background tasks", () => {
  // A new file for each test: a reader goes on from where it stopped in a path it knows.
  let file = "";
  let count = 0;
  const registry = path.join(home, ".claude", "sessions");
  const started = Date.now() - 60_000;
  const append = (...lines: object[]): void => lines.forEach((line) => appendFileSync(file, `${JSON.stringify(line)}\n`));
  const start = (id: string, name: string, input: object, result: object, at: number): void => append(
    {type: "assistant", message: {content: [{type: "tool_use", id: `toolu_${id}`, name, input}]}},
    {type: "user", timestamp: new Date(at).toISOString(), toolUseResult: result, message: {content: [{type: "tool_result", tool_use_id: `toolu_${id}`, content: "x"}]}});
  const shell = (id: string, input: object, at: number): void => start(id, "Bash", input, {stdout: "", backgroundTaskId: id}, at);
  const monitor = (id: string, limits: object): void => start(id, "Monitor", {command: "tail -f x", description: id}, {taskId: id, ...limits}, started);
  const notify = (id: string, rest: string): object =>
    ({type: "queue-operation", operation: "enqueue", content: `<task-notification>\n<task-id>${id}</task-id>\n${rest}\n</task-notification>`});
  const ids = async (): Promise<string[]> => (await terminalBackground(file, "~/.claude", ID)).map((task) => task.id);

  beforeEach(() => {
    file = path.join(home, `${count += 1}.jsonl`);
    writeFileSync(file, "");
    mkdirSync(registry, {recursive: true});
    writeFileSync(path.join(registry, `${process.pid}.json`), JSON.stringify({sessionId: ID, startedAt: started - 1000}));
  });

  it("shows a task with no end mark as unseen, by its description or else its command", async () => {
    shell("b1", {command: "npm run dev", description: "Dev server"}, started);
    shell("b2", {command: "sleep 99"}, started);
    start("fg", "Bash", {command: "ls"}, {stdout: "a"}, started);
    expect(await terminalBackground(file, "~/.claude", ID)).toEqual([
      {id: "b1", kind: "shell", label: "Dev server", startedAt: new Date(started).toISOString(), status: "unseen"},
      {id: "b2", kind: "shell", label: "sleep 99", startedAt: new Date(started).toISOString(), status: "unseen"},
    ]);
  });

  it("drops one that ended or was stopped, not one whose Monitor only spoke or whose end is quoted in a tool's output", async () => {
    for (const id of ["b1", "b2", "b3"]) {
      shell(id, {command: "x"}, started);
    }
    monitor("m1", {timeoutMs: 600_000, persistent: false});
    monitor("m2", {timeoutMs: 600_000, persistent: false});
    append(notify("m1", "<event>tick</event>"), notify("m2", "<status>completed</status>"), notify("b1", "<status>failed</status>"),
      {type: "user", toolUseResult: {message: "Successfully stopped task: b2", task_id: "b2", task_type: "local_bash"}, message: {content: []}},
      {type: "user", toolUseResult: {stdout: JSON.stringify(notify("b3", "<status>completed</status>"))}, message: {content: []}});
    expect(await ids()).toEqual(["b3", "m1"]);
    append(notify("b3", "<status>killed</status>")); // read on from where it stopped
    expect(await ids()).toEqual(["m1"]);
  });

  it("drops a Monitor past its time limit, unless it is persistent", async () => {
    monitor("m1", {timeoutMs: 30_000, persistent: false});
    monitor("m2", {timeoutMs: 30_000, persistent: true});
    expect(await ids()).toEqual(["m2"]);
  });

  it("shows nothing an earlier process started, and nothing once the session is closed", async () => {
    shell("old", {command: "x"}, started - 5000);
    shell("new", {command: "x"}, started);
    expect(await ids()).toEqual(["new"]);
    rmSync(registry, {recursive: true});
    expect(await ids()).toEqual([]);
  });
});
