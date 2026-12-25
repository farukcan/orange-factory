import {execFileSync} from "node:child_process";
import {mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {runRecipe} from "../server/just";
import {clearRun, launch, stopRun, streamRuns} from "../server/recipe-runs";
import {OUTPUT_CHARS, type RecipeQuestion, type RecipeRunMessage} from "../shared/recipes";
import {applyRun, type RecipeRun, type RecipeRuns} from "../web/src/commands/runs";

// What the page would show, over the same stream and reducer.
let runs: RecipeRuns = new Map();
let page = new AbortController();
let cwd = "";

const sh = (name: string, script: string): void => launch(name, "sh", ["-c", script], cwd);
const shown = (name: string): RecipeRun | undefined => runs.get(name);
const ended = (name: string, timeout: number): Promise<void> => vi.waitFor(() => expect(shown(name)?.state).toBe("ended"), {timeout});
const prints = (name: string, text: string): Promise<void> => vi.waitFor(() => expect(shown(name)?.output).toContain(text), {timeout: 3000});
const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
const childPid = async (): Promise<number> => Number(await readFile(path.join(cwd, "child"), "utf8"));

beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), "of-runs-"));
  runs = new Map();
  page = new AbortController();
  void streamRuns(async (message) => { runs = applyRun(runs, message); }, page.signal);
});
afterEach(async () => {
  page.abort();
  vi.restoreAllMocks();
  await rm(cwd, {recursive: true, force: true});
});

describe("recipe runs", () => {
  it("shows output before the run ends, then its exit code, and again to a page opened later", async () => {
    sh("live", "echo first; sleep 1; echo ikinci ş >&2; exit 3");
    await prints("live", "first");
    expect(shown("live")).toMatchObject({state: "running", exit: null});
    await ended("live", 4000);
    expect(shown("live")).toMatchObject({exit: 3, output: "first\nikinci ş\n"});
    const replayed: RecipeRunMessage[] = [];
    const later = new AbortController();
    await streamRuns(async (message) => { replayed.push(message); later.abort(); }, later.signal);
    expect(replayed).toContainEqual(expect.objectContaining({name: "live", state: "ended", exit: 3, offset: 0, text: "first\nikinci ş\n"}));
  });

  it("refuses a second start while running, not after", async () => {
    sh("once", "sleep 0.5");
    expect(() => sh("once", "true")).toThrow(/already running/);
    await ended("once", 3000);
    sh("once", "echo again");
    await prints("once", "again");
    await ended("once", 3000);
    expect(() => stopRun("once")).toThrow(/not running/);
  });

  it("forgets an ended run on every page, never a running one; a new run starts from empty", async () => {
    sh("gone", "echo old; sleep 0.5");
    await prints("gone", "old");
    expect(() => clearRun("gone")).toThrow(/still running/);
    await ended("gone", 3000);
    expect(shown("gone")?.output).toBe("old\n");
    clearRun("gone");
    clearRun("gone");
    await vi.waitFor(() => expect(shown("gone")).toBeUndefined());
    const replayed: RecipeRunMessage[] = [];
    const later = new AbortController();
    setTimeout(() => later.abort(), 400);
    await streamRuns(async (message) => { replayed.push(message); }, later.signal);
    expect(replayed.map(({name}) => name)).not.toContain("gone");
    sh("gone", "echo new");
    await ended("gone", 3000);
    expect(shown("gone")?.output).toBe("new\n");
  });

  it("stops what the run started too", async () => {
    sh("tree", "sleep 60 & echo $! > child; echo up; wait");
    await prints("tree", "up");
    const pid = await childPid();
    stopRun("tree");
    await ended("tree", 3000);
    expect([alive(pid), shown("tree")?.exit]).toEqual([false, "SIGTERM"]);
  });

  it("still runs, and can be stopped, while a silent background process is left", async () => {
    sh("left", "sleep 60 >/dev/null 2>&1 & echo $! > child; echo up");
    await prints("left", "up");
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(shown("left")?.state).toBe("running");
    stopRun("left");
    await ended("left", 3000);
    expect(alive(await childPid())).toBe(false);
  });

  it("ends though a daemon that left the group holds the output open", async () => {
    const daemon = 'const c = require("node:child_process").spawn("sleep", ["6"], {detached: true, stdio: "inherit"}); c.unref(); console.log("up")';
    launch("daemon", process.execPath, ["-e", daemon], cwd);
    await prints("daemon", "up");
    await ended("daemon", 3000);
    expect(shown("daemon")?.exit).toBe(0);
  });

  it("kills after 5 seconds what ignores SIGTERM", async () => {
    sh("stubborn", "trap '' TERM; echo up; while :; do sleep 0.2; done");
    await prints("stubborn", "up");
    stopRun("stubborn");
    await vi.waitFor(() => expect(shown("stubborn")?.state).toBe("stopping"), {timeout: 2000});
    await ended("stubborn", 8000);
    expect(shown("stubborn")?.exit).toBe("SIGKILL");
  }, 12_000);

  it("leaves nothing running when the panel closes", async () => {
    sh("closing", "trap '' TERM; sleep 60 & echo $! > child; echo up; wait");
    await prints("closing", "up");
    const kill = process.kill.bind(process);
    // The signal the panel ends itself with must not end the test.
    const spy = vi.spyOn(process, "kill").mockImplementation((pid, signal) => pid === process.pid || kill(pid, signal));
    process.emit("SIGHUP", "SIGHUP");
    expect(spy).toHaveBeenCalledWith(process.pid, "SIGHUP");
    await ended("closing", 3000);
    expect(alive(await childPid())).toBe(false);
  });

  it("keeps the end of a long output", async () => {
    sh("long", `head -c ${OUTPUT_CHARS * 3} /dev/zero | tr '\\0' x; echo end`);
    await ended("long", 5000);
    expect(shown("long")?.output).toHaveLength(OUTPUT_CHARS);
    expect(shown("long")).toMatchObject({printed: OUTPUT_CHARS * 3 + 4, output: expect.stringMatching(/xend\n$/)});
  });
});

describe("applyRun", () => {
  const message = (offset: number, text: string, startedAt: number): RecipeRunMessage =>
    ({name: "a", startedAt, state: "running", exit: null, offset, text});

  it("adds text that follows on, starts over after a gap or for a new run, and forgets all on a reconnect", () => {
    const first = applyRun(applyRun(new Map(), message(0, "ab", 1)), message(2, "c", 1));
    expect(first.get("a")).toMatchObject({output: "abc", printed: 3});
    expect(applyRun(first, message(9, "z", 1)).get("a")).toMatchObject({output: "z", printed: 10});
    expect(applyRun(first, message(0, "n", 2)).get("a")).toMatchObject({output: "n", printed: 1});
    expect(applyRun(first, null).size).toBe(0);
  });
});

describe("runRecipe", () => {
  const hasJust = ((): boolean => {
    try {
      execFileSync("just", ["--version"], {stdio: "ignore"});
      return true;
    } catch {
      return false;
    }
  })();

  const run = (name: string, values: Record<string, string>, confirmed: RecipeQuestion[]): Promise<void> => runRecipe(cwd, {name, values, confirmed});

  it.skipIf(!hasJust)("runs a recipe in the project folder; refuses an unknown or private one, and one that takes an option", async () => {
    await writeFile(path.join(cwd, "justfile"), "ok:\n    @ls\n    @exit 4\n_hidden:\n    echo\n[arg('x', long)]\nopt x='1':\n    echo\n");
    await run("ok", {}, []);
    await ended("ok", 4000);
    expect(shown("ok")).toMatchObject({exit: 4, output: expect.stringContaining("justfile")});
    for (const [name, status] of [["nope", 404], ["--list", 404], ["_hidden", 404], ["opt", 422]] as const) {
      await expect(run(name, {}, [])).rejects.toMatchObject({status});
    }
  });

  it.skipIf(!hasJust)("passes each value as one argument, and refuses a missing or an unknown one", async () => {
    await writeFile(path.join(cwd, "justfile"), "set positional-arguments\nargs a b=`echo made` *rest:\n    @printf '[%s]' \"$@\"\n");
    await expect(run("args", {}, [])).rejects.toMatchObject({status: 422, message: expect.stringContaining('"a"')});
    await expect(run("args", {a: "1", more: "2"}, [])).rejects.toMatchObject({status: 422, message: expect.stringContaining('"more"')});
    await run("args", {a: "--yes it's \"x\"", b: "", rest: ""}, []);
    await ended("args", 4000);
    expect(shown("args")).toMatchObject({exit: 0, output: "[--yes it's \"x\"][made]"});
    await run("args", {a: "1", b: "2", rest: "3 4\n--list\n"}, []);
    await vi.waitFor(() => expect(shown("args")?.output).toBe("[1][2][3 4][--list]"), {timeout: 4000});
    await ended("args", 4000);
  });

  it.skipIf(!hasJust)("runs a confirmed recipe, or one that depends on it, only when that confirmation is approved", async () => {
    await writeFile(path.join(cwd, "justfile"), "dep: sure\n    @echo dep\n[confirm('Sure?')]\nsure:\n    @echo ran\n");
    await expect(run("sure", {}, [])).rejects.toMatchObject({status: 422});
    const asks = (recipe: string, text: string): RecipeQuestion => ({recipe, question: {kind: "text", text}});
    await expect(run("dep", {}, [asks("sure", "An older question?")])).rejects.toMatchObject({status: 422});
    await expect(run("dep", {}, [asks("dep", "Sure?")])).rejects.toMatchObject({status: 422, message: expect.stringContaining("sure")});
    await run("dep", {}, [asks("sure", "Sure?")]);
    await ended("dep", 4000);
    expect(shown("dep")).toMatchObject({exit: 0, output: "ran\ndep\n"});
  });

  it.skipIf(!hasJust)("asks for the confirmation of a private recipe that runs after it, and of one in a module", async () => {
    await writeFile(path.join(cwd, "justfile"), "mod tools\nall: tools::outer && _after\n    @echo all\n[confirm('After?')]\n_after:\n    @echo after\n");
    await writeFile(path.join(cwd, "tools.just"), "outer: inner\n    @echo outer\n[confirm]\ninner:\n    @echo inner\n");
    const after: RecipeQuestion = {recipe: "_after", question: {kind: "text", text: "After?"}};
    await expect(run("all", {}, [after])).rejects.toMatchObject({status: 422, message: expect.stringContaining("tools::inner")});
    const inner: RecipeQuestion = {recipe: "tools::inner", question: {kind: "none"}};
    await expect(run("all", {}, [inner])).rejects.toMatchObject({status: 422, message: expect.stringContaining("_after")});
    await run("all", {}, [after, inner]);
    await ended("all", 4000);
    expect(shown("all")).toMatchObject({exit: 0, output: "inner\nouter\nall\nafter\n"});
  });

  it.skipIf(!hasJust)("starts once when asked several times at the same moment", async () => {
    await writeFile(path.join(cwd, "justfile"), "race:\n    @sleep 1\n");
    const starts = await Promise.allSettled([1, 2, 3, 4].map(() => run("race", {}, [])));
    expect(starts.filter(({status}) => status === "fulfilled")).toHaveLength(1);
    expect(starts.filter((start) => start.status === "rejected" && start.reason.status === 409)).toHaveLength(3);
    await ended("race", 4000);
  });
});
