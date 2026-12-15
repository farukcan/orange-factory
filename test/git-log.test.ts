import {execFileSync} from "node:child_process";
import {mkdtemp, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";

// The git layer runs in process.cwd() (ROOT, read at import): a throwaway repo, imported after the chdir.
const home = process.cwd();
const dir = await mkdtemp(path.join(tmpdir(), "of-git-"));
const git = (...args: string[]): string =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], {cwd: dir, encoding: "utf8"});
await writeFile(path.join(dir, "a.txt"), "visible\n");
await writeFile(path.join(dir, ".env"), "SECRET=1\n");
git("init", "-q");
git("add", "-A");
git("commit", "-qm", "init");
process.chdir(dir);
const {readCommit} = await import("../server/git/log");
const {fileDiff} = await import("../server/git/diff");

afterAll(async () => {
  process.chdir(home);
  await rm(dir, {recursive: true, force: true});
});

describe("commit view", () => {
  it("lists a hidden file but leaves its content out of the patch", async () => {
    const detail = await readCommit(git("rev-parse", "HEAD").trim());
    expect(detail.files.map((file) => file.path).sort()).toEqual([".env", "a.txt"]);
    expect(JSON.stringify(detail.diff)).toContain("visible");
    expect(JSON.stringify(detail.diff)).not.toContain("SECRET");
  });

  it("leaves out a secret renamed to a visible name, in the commit and in the staged diff", async () => {
    // Similar enough for -M to pair them: only the removed secret line must stay out.
    await writeFile(path.join(dir, "server.key"), "KEYLINE\nshared 1\nshared 2\nshared 3\n");
    git("add", "-A");
    git("commit", "-qm", "key");
    git("mv", "server.key", "server.key.old");
    await writeFile(path.join(dir, "server.key.old"), "shared 1\nshared 2\nshared 3\nnew\n");
    git("add", "-A");
    await expect(fileDiff("server.key.old", "staged")).rejects.toMatchObject({status: 403});
    git("commit", "-qm", "rename");
    expect(JSON.stringify((await readCommit(git("rev-parse", "HEAD").trim())).diff)).not.toContain("KEYLINE");
  });
});
