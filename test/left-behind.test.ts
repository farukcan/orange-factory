import {execFileSync} from "node:child_process";
import {mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, expect, it} from "vitest";
import {leftBehind} from "../web/src/work/card-work";

// ROOT is process.cwd() at import: a throwaway repository, imported after the chdir.
const before = process.cwd();
const root = realpathSync(mkdtempSync(path.join(tmpdir(), "of-left-")));
process.chdir(root);
const {readStatus} = await import("../server/git/status");

const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=T", "-c", "user.email=t@example.com", ...args], {cwd: root, encoding: "utf8"});
const put = (...files: string[]): void => files.forEach((file) => {
  mkdirSync(path.dirname(file), {recursive: true});
  writeFileSync(file, `${Math.random()}\n`);
});
const listed = async (classPaths: string[]): Promise<string[]> => leftBehind((await readStatus()).changes, classPaths).sort();

afterAll(() => {
  process.chdir(before);
  rmSync(root, {recursive: true, force: true});
});

it("lists the uncommitted files a new worktree will lack, without cards and deleted files", async () => {
  git("init", "-q", "-b", "main");
  put("code.ts", "staged.ts", "gone.ts", "gone-staged.ts", "old.ts", "docs/spec.md", "docs/jobs/JOB-001-a.md");
  git("add", "-A");
  git("commit", "-qm", "first");
  expect(await listed(["docs/jobs"])).toEqual([]);

  put("code.ts", "staged.ts", "docs/spec.md", "docs/jobs/JOB-001-a.md", "docs/jobs/JOB-002-b.md", "docs/jobs-notes.md", ".claude/agents/yeni ş.md");
  git("add", "staged.ts");
  git("mv", "old.ts", "renamed.ts");
  git("rm", "-q", "gone-staged.ts");
  rmSync("gone.ts");
  const files = [".claude/agents/yeni ş.md", "code.ts", "docs/jobs-notes.md", "docs/spec.md", "renamed.ts", "staged.ts"];
  expect(await listed(["docs/jobs"])).toEqual(files);
  // A class at the project's top is not shared with the session, so it hides nothing.
  expect(await listed([".", "docs/jobs"])).toEqual(files);
});
