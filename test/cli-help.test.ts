import {execFileSync} from "node:child_process";
import {mkdtemp, rm} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {afterEach, expect, it, vi} from "vitest";
import {createCard} from "../server/cards/write";
import {serveCommand} from "../server/commands/serve";

// Runs the real command module with its arguments; the commands that would act are stubbed.
vi.mock("../server/commands/serve", () => ({serveCommand: vi.fn()}));
vi.mock("../server/cards/write", () => ({createCard: vi.fn()}));

const argv = process.argv;
afterEach(() => {
  process.argv = argv;
  process.exitCode = 0;
  vi.restoreAllMocks();
  vi.resetModules();
});

const cli = async (...args: string[]): Promise<{code: number | string | null | undefined; out: unknown[][]; err: unknown[][]}> => {
  const out = vi.spyOn(console, "log").mockImplementation(() => {});
  const err = vi.spyOn(console, "error").mockImplementation(() => {});
  process.argv = ["node", "orange-factory", ...args];
  await import("../server/cli");
  return {code: process.exitCode, out: out.mock.calls, err: err.mock.calls};
};

const usage = [[expect.stringMatching(/^usage: orange-factory .*\| --help$/)]];

it.each(["--help", "-h", "serve --help", "work --help", "work start --help", "validate --help", "card new docs/jobs --help"])("%s prints the usage and does nothing else", async (line) => {
  expect(await cli(...line.split(" "))).toEqual({code: 0, out: usage, err: []});
  expect(serveCommand).not.toHaveBeenCalled();
  expect(createCard).not.toHaveBeenCalled();
});

it.each(["work", "nope"])("%s is a wrong use", async (line) => {
  const {code, out, err} = await cli(line);
  // In a worktree `work` is first told that it uses the main folder.
  expect({code, out, last: err.at(-1)}).toEqual({code: 2, out: [], last: usage[0]});
});

// The suite may run from the main folder, where nothing redirects: make a worktree so the skip is always checked.
it("in a git worktree, work --help does not announce the main folder", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "of-help-"));
  const git = (...args: string[]): void => void execFileSync("git", ["-C", root, ...args], {stdio: "ignore"});
  git("init", "-q");
  git("-c", "user.email=a@b", "-c", "user.name=a", "commit", "-q", "--allow-empty", "-m", "i");
  git("worktree", "add", "-q", "linked");
  const before = process.cwd();
  process.chdir(path.join(root, "linked"));
  try {
    expect(await cli("work", "--help")).toEqual({code: 0, out: usage, err: []});
  } finally {
    process.chdir(before);
    await rm(root, {recursive: true, force: true});
  }
});
