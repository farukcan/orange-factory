import {execFileSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, beforeEach, expect} from "vitest";

// A throwaway repository and home, and a `git` on PATH that can die: after `left` writes every call fails, which leaves
// what a killed panel leaves. It can also run a script once, right before a worktree is removed. Set before the server's modules are imported. Shared by the merge and discard tests,
// each file in its own process and repository.
const before = {cwd: process.cwd(), home: process.env.HOME, path: process.env.PATH};
export const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-close-")));
export const root = path.join(base, "project");
const left = path.join(base, "left");
const script = path.join(base, "before-remove");
export const realGit = execFileSync("which", ["git"], {encoding: "utf8"}).trim();
for (const dir of [path.join(root, "job"), path.join(root, "plain"), path.join(base, "home"), path.join(base, "bin")]) {
  mkdirSync(dir, {recursive: true});
}
writeFileSync(path.join(base, "bin/git"), `#!/bin/sh
read -r left < '${left}'
[ "$left" = 0 ] && { echo "the panel is dead" >&2; exit 1; }
case "$left $*" in all*) ;; *--literal-pathspecs*|*" add -A"|*" commit "*|*" commit-tree "*|*" merge "*|*" worktree remove "*) echo $((left - 1)) > '${left}' ;; esac
case "$*" in *" worktree remove "*) [ -f '${script}' ] && mv '${script}' '${script}.run' && sh '${script}.run' ;; esac
exec '${realGit}' "$@"
`, {mode: 0o755});
export const dieAfter = (writes: number | "all"): void => writeFileSync(left, String(writes));
export const beforeRemove = (commands: string): void => writeFileSync(script, commands);
dieAfter("all");
process.chdir(root);
process.env.HOME = path.join(base, "home");
process.env.PATH = `${path.join(base, "bin")}${path.delimiter}${before.path}`;

export const git = (cwd: string, ...args: string[]): string => execFileSync(realGit, args, {cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]}).trim();
export const put = (folder: string, name: string, text: string): void => writeFileSync(path.join(folder, name), text);
export const commitIn = (folder: string, subject: string): void => {
  git(folder, "add", "-A");
  git(folder, "commit", "-qm", subject);
};
git(root, "init", "-q", "-b", "main");
git(root, "config", "user.name", "Test");
git(root, "config", "user.email", "test@example.com");
const SCHEMA = "type: object\nproperties: {title: {type: string}, status: {enum: [todo, doing, review, done]}}\n";
put(root, "job/schema.yaml", SCHEMA);
put(root, "job/index.yaml", "title: Jobs\nprefix: JOB\nwork: {field: status, merge: {review: done}, discard: {doing: todo, review: todo}}\n");
put(root, "plain/schema.yaml", SCHEMA);
put(root, "plain/index.yaml", "title: Plain\nprefix: PLN\n");
put(root, ".gitignore", "ignored\n");
put(root, "f", "a\nb\nc\n");
commitIn(root, "first");

export const {openWorktree} = await import("../server/work/open");

const cardFile = (id: string): string => `${id.startsWith("JOB") ? "job" : "plain"}/${id}-x.md`;
export const card = (id: string): string => readFileSync(path.join(root, cardFile(id)), "utf8");
export const statusOf = (id: string): string => /status: (.*)/.exec(card(id))![1];
/** A card in review with a worktree holding one committed and one uncommitted file of its own. */
export const work = async (id: string): Promise<string> => {
  put(root, cardFile(id), "---\ntitle: X\nstatus: review\n---\n");
  const {path: folder} = await openWorktree(id);
  put(folder, `${id}.txt`, "committed\n");
  commitIn(folder, `work on ${id}`);
  put(folder, `${id}.new`, "uncommitted\n");
  return folder;
};
/** The main folder's own changes; the cards there are never committed in this test. */
export const mainChanges = (): string => git(root, "status", "--porcelain", "--", ".", ":!job", ":!plain");
export const commitMain = (subject: string): void => {
  git(root, "add", "-A", "--", ".", ":!job", ":!plain");
  git(root, "commit", "-qm", subject);
};
export const mainLog = (): string[] => git(root, "log", "--format=%s", "main").split("\n");
export const isGone = (id: string, folder: string): void => {
  expect(existsSync(folder)).toBe(false);
  expect(git(root, "branch", "--list", `of/${id}`)).toBe("");
  expect(git(root, "worktree", "list", "--porcelain")).not.toContain(folder);
};

beforeEach(() => {
  dieAfter("all");
  git(root, "checkout", "-q", "main");
});
afterAll(() => {
  process.chdir(before.cwd);
  Object.assign(process.env, {HOME: before.home, PATH: before.path});
  rmSync(base, {recursive: true, force: true});
});
