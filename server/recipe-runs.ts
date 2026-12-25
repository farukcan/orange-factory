import {spawn} from "node:child_process";
import {setTimeout as sleep} from "node:timers/promises";
import {OUTPUT_CHARS, type RecipeRunMessage, type RecipeRunStatus} from "../shared/recipes.js";
import {fail} from "./http.js";
import {groupAlive, killGroup, stopWithPanel} from "./process-group.js";

/**
 * Recipes the panel runs: the last run of each, with the end of its output, in memory until the panel closes.
 * Over 100 lines: starting, stopping, clearing and streaming share the one `runs` map.
 */

const KILL_AFTER_MS = 5000;
const POLL_MS = 200;
// How many polls the output gets to end after the last process of the group did.
const DRAIN_POLLS = 5;

// `printed`: characters in all the output, of which `output` is the end.
type Run = RecipeRunStatus & {pid: number; output: string; printed: number};

const runs = new Map<string, Run>();

const statusOf = ({name, startedAt, state, exit}: Run): RecipeRunStatus => ({name, startedAt, state, exit});

/** Runs `command` without a shell or input, as the run of `name`; refused while the last one still runs. */
export const launch = (name: string, command: string, args: string[], cwd: string): void => {
  if ((runs.get(name)?.state ?? "ended") !== "ended") {
    fail(409, `"${name}" is already running`);
  }
  const child = spawn(command, args, {cwd, detached: true, stdio: ["ignore", "pipe", "pipe"]});
  const {pid} = child;
  if (pid === undefined) {
    child.once("error", (error) => console.error("orange-factory: could not start a recipe", {name, command, cwd, error: error.message}));
    return fail(500, `could not start "${command}" in ${cwd}`);
  }
  const run: Run = {name, startedAt: Date.now(), state: "running", exit: null, pid, output: "", printed: 0};
  runs.set(name, run);
  const untrack = stopWithPanel(pid);
  const keep = (chunk: string): void => {
    run.output = (run.output + chunk).slice(-OUTPUT_CHARS);
    run.printed += chunk.length;
  };
  child.stdout.setEncoding("utf8").on("data", keep);
  child.stderr.setEncoding("utf8").on("data", keep);
  let closed = false;
  child.on("close", () => { closed = true; });
  child.on("exit", (code, signal) => {
    let drains = DRAIN_POLLS;
    // Over only when the group is empty: a background process with its own output outlives `just`, and has to stay stoppable.
    const settle = (): void => {
      if (groupAlive(pid)) {
        setTimeout(settle, POLL_MS);
        return;
      }
      untrack();
      // The last output may still be on its way; a daemon that left the group can hold the pipe open for good.
      if (!closed && drains > 0) {
        drains -= 1;
        setTimeout(settle, POLL_MS);
        return;
      }
      child.stdout.destroy();
      child.stderr.destroy();
      run.exit = code ?? signal;
      run.state = "ended";
    };
    settle();
  });
};

/** SIGTERM to the whole group, SIGKILL if something of it is still there after 5 seconds. */
export const stopRun = (name: string): void => {
  const run = runs.get(name);
  if (run === undefined || run.state === "ended") {
    return fail(409, `"${name}" is not running`);
  }
  if (run.state === "stopping") {
    return;
  }
  run.state = "stopping";
  killGroup(run.pid, "SIGTERM");
  setTimeout(() => {
    // Not once it ended: another group may have the number by then.
    if (run.state !== "ended") {
      killGroup(run.pid, "SIGKILL");
    }
  }, KILL_AFTER_MS);
};

/** Forgets the ended run of `name` and its output; nothing to do if another page was first. */
export const clearRun = (name: string): void => {
  if ((runs.get(name)?.state ?? "ended") !== "ended") {
    fail(409, `"${name}" is still running`);
  }
  runs.delete(name);
};

type Sent = {startedAt: number; state: RecipeRunStatus["state"]; printed: number};

/**
 * Every run as it is now, then what changes, until `signal` aborts. Polled, and each message waits for
 * the one before: a recipe that floods its output costs a slow browser the middle of it, not the panel its memory.
 */
export const streamRuns = async (send: (message: RecipeRunMessage) => Promise<void>, signal: AbortSignal): Promise<void> => {
  const sent = new Map<string, Sent>();
  while (!signal.aborted) {
    for (const run of [...runs.values()]) {
      const {name, startedAt, state, printed, output} = run;
      const last = sent.get(name);
      const known = last?.startedAt === startedAt ? last : null;
      if (known === null || known.state !== state || known.printed !== printed) {
        sent.set(name, {startedAt, state, printed});
        const offset = Math.max(known?.printed ?? 0, printed - output.length);
        await send({...statusOf(run), offset, text: output.slice(output.length - (printed - offset))});
      }
    }
    for (const name of [...sent.keys()].filter((key) => !runs.has(key))) {
      sent.delete(name);
      await send({name, cleared: true});
    }
    await sleep(POLL_MS);
  }
};
