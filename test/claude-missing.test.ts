import os from "node:os";
import {afterEach, expect, test, vi} from "vitest";
import {claudeSpawnError} from "../server/claude/config.js";
import {probeControl} from "../server/sessions/control-probe.js";

const enoent = Object.assign(new Error("spawn claude ENOENT"), {code: "ENOENT"});

afterEach(() => vi.unstubAllEnvs());

test("a missing claude says what to do, a missing working folder keeps the raw error", () => {
  expect(claudeSpawnError(enoent, os.tmpdir())).toContain("Install Claude Code");
  expect(claudeSpawnError(enoent, "/no/such/folder")).toBe("spawn claude ENOENT");
});

test("a probe with no claude on PATH rejects with what to do", async () => {
  vi.stubEnv("PATH", "/no/such/folder");
  await expect(probeControl("~/.claude", os.tmpdir(), [], {subtype: "get_usage"})).rejects.toThrow("Install Claude Code");
});
