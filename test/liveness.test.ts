import {spawnSync} from "node:child_process";
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, beforeEach, describe, expect, it, vi} from "vitest";
import {livenessOf} from "../server/sessions/liveness";
import {MAIN_FOLDER} from "../server/work/worktrees";

const ID = "11111111-2222-3333-4444-555555555555";
const home = mkdtempSync(path.join(tmpdir(), "of-liveness-"));
vi.stubEnv("HOME", home);
afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(home, {recursive: true, force: true});
});

const registry = path.join(home, ".claude", "sessions");
const register = (pid: number, text: string): void => writeFileSync(path.join(registry, `${pid}.json`), text);
const opened = (sessionId: string): string => JSON.stringify({sessionId, formerNames: [{sessionId: ID}]});
const written = (mtimeMs: number) => ({configDir: "~/.claude", folder: MAIN_FOLDER, path: path.join(home, `${ID}.jsonl`), mtimeMs});

beforeEach(() => {
  rmSync(registry, {recursive: true, force: true});
  mkdirSync(registry, {recursive: true});
});

describe("liveness of a terminal session", () => {
  it("is closed once its process is gone, however fresh the transcript: Claude Code writes to it as it exits", async () => {
    expect(await livenessOf(ID, written(Date.now()))).toBe("inactive");
    register(spawnSync("true").pid, opened(ID)); // left behind by a killed process
    register(process.pid, opened("another"));
    expect(await livenessOf(ID, written(Date.now()))).toBe("inactive");
    rmSync(registry, {recursive: true});
    expect(await livenessOf(ID, written(Date.now()))).toBe("inactive");
  });

  it("is active while a running process has it open and writes to it", async () => {
    register(process.pid, opened(ID));
    expect(await livenessOf(ID, written(Date.now()))).toBe("terminal_active");
    expect(await livenessOf(ID, written(Date.now() - 600_000))).toBe("inactive");
  });

  it("reads a file again when caught half-written, and skips one that stays broken", async () => {
    register(process.pid, opened(ID).slice(0, 20));
    const liveness = livenessOf(ID, written(Date.now()));
    setTimeout(() => register(process.pid, opened(ID)), 10);
    expect(await liveness).toBe("terminal_active");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    register(process.ppid, "");
    expect(await livenessOf(ID, written(Date.now()))).toBe("terminal_active");
    expect(warn).toHaveBeenCalledOnce();
  });
});
