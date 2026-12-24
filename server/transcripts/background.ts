import {transcriptFold} from "./fold.js";
import {blocksOf, type Line} from "./line.js";

/**
 * Background shells and Monitors a session's transcript shows started and not ended. A start is a tool result naming
 * the task; an end is a `<task-notification>` with a `<status>` (without one it is a Monitor's event) or a TaskStop
 * that worked. Many ends are never written, so a task left here may be over.
 * shortcut: undocumented fields; if Claude Code renames them, terminal sessions list no tasks. Those a subagent
 * started are in its own transcript and not listed; read the subagents' transcripts too if they are missed.
 * shortcut: a command moved to the background midway counts its run time from that move, not from its start.
 */

/** `endsBy`: when a Monitor's time limit ends it (its expiry notice carries no `<status>`); null without one. */
export type OpenTask = {id: string; kind: "shell" | "monitor"; label: string; startedAt: number; endsBy: number | null};

type Tasks = {asked: {[toolUseId: string]: string}; open: OpenTask[]};

type Result = {backgroundTaskId?: string; taskId?: string; timeoutMs?: number; persistent?: boolean; task_id?: string; task_type?: string};

const CALL = /"name":"(Bash|Monitor)"/;
const NOTIFICATION = /<task-notification>.*?<\/task-notification>/g;

/** The task a Monitor call started, from the call's structured result; null for any other tool's. */
export const monitorIn = (result: unknown): string | null => {
  const {taskId, timeoutMs} = (result ?? {}) as Result;
  return taskId !== undefined && timeoutMs !== undefined ? taskId : null;
};

const without = (tasks: Tasks, ids: (string | undefined)[]): Tasks =>
  (tasks.open.some((task) => ids.includes(task.id)) ? {...tasks, open: tasks.open.filter((task) => !ids.includes(task.id))} : tasks);

const withCalls = (tasks: Tasks, line: Line): Tasks => {
  const calls = blocksOf(line).filter((block) => block.type === "tool_use" && (block.name === "Bash" || block.name === "Monitor"));
  const labels = calls.map((block) => {
    const {description, command} = (block.input ?? {}) as {description?: string; command?: string};
    return [block.id ?? "", description ?? command ?? ""];
  });
  return {...tasks, asked: {...tasks.asked, ...Object.fromEntries(labels) as Tasks["asked"]}};
};

const withResult = (tasks: Tasks, line: Line & {toolUseResult?: unknown}): Tasks => {
  const result = (line.toolUseResult ?? {}) as Result;
  if (result.task_type !== undefined) {
    return without(tasks, [result.task_id]);
  }
  const call = blocksOf(line).find((block) => block.type === "tool_result")?.tool_use_id ?? "";
  const {[call]: label, ...asked} = tasks.asked;
  const monitor = monitorIn(result);
  const id = monitor ?? result.backgroundTaskId;
  if (id === undefined) {
    return {...tasks, asked};
  }
  const startedAt = Date.parse(line.timestamp ?? "");
  const endsBy = monitor === null || result.persistent === true ? null : startedAt + (result.timeoutMs ?? 0);
  return {asked, open: [...tasks.open, {id, kind: monitor === null ? "shell" : "monitor", label: label ?? "", startedAt, endsBy}]};
};

const step = (tasks: Tasks, line: string): Tasks => {
  if (line.includes('"toolUseResult"')) {
    // Most results are other tools': parsed only when one answers a call waited for, or may be a TaskStop's.
    return line.includes('"task_type"') || Object.keys(tasks.asked).some((id) => line.includes(id))
      ? withResult(tasks, JSON.parse(line) as Line) : tasks;
  }
  if (tasks.open.length > 0 && line.includes("<task-notification>") && ["user", "queue-operation"].includes((JSON.parse(line) as Line).type ?? "")) {
    const ended = (line.match(NOTIFICATION) ?? []).filter((text) => text.includes("<status>"));
    return without(tasks, ended.map((text) => /<task-id>(.*?)<\/task-id>/.exec(text)?.[1]));
  }
  return CALL.test(line) ? withCalls(tasks, JSON.parse(line) as Line) : tasks;
};

const readTasks = transcriptFold<Tasks>({asked: {}, open: []}, step);

export const openTasks = async (file: string): Promise<OpenTask[]> => (await readTasks(file)).open;
