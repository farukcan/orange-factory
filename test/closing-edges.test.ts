import {existsSync, mkdirSync, rmSync, writeFileSync} from "node:fs";
import path from "node:path";
import {afterEach, describe, expect, it} from "vitest";
import {closeBlock} from "../shared/closing";
import {base, beforeRemove, commitIn, commitMain, dieAfter, git, isGone, mainLog, put, root, statusOf, work} from "./closing-repo";

// Past 100 lines on purpose: what hooks, settings and other people do to a merge or a discard, each once, in one repository.
const {mergeWork} = await import("../server/work/merge");
const {discardWork} = await import("../server/work/discard");
const {closeInfo} = await import("../server/work/close-info");
const {workInfo} = await import("../server/work/info");
const {transcriptsDir} = await import("../server/claude/config");

const HOOKS = ["pre-commit", "prepare-commit-msg"];
const hook = (name: string, body: string): void => writeFileSync(path.join(root, ".git/hooks", name), `#!/bin/sh\n${body}\n`, {mode: 0o755});
afterEach(() => HOOKS.forEach((name) => rmSync(path.join(root, ".git/hooks", name), {force: true})));

describe("ending a card's work", () => {
  it("refuses a repository inside the worktree, committed or not: no commit would have its files", async () => {
    const folder = await work("JOB-400");
    const inner = path.join(folder, "inner");
    git(folder, "init", "-q", inner);
    git(inner, "config", "user.name", "Test");
    git(inner, "config", "user.email", "test@example.com");
    put(inner, "x", "only here\n");
    commitIn(inner, "inner");
    const head = mainLog()[0];
    await expect(discardWork("JOB-400")).rejects.toThrow("inner in");
    git(folder, "commit", "-qm", "with a pointer");
    await expect(mergeWork("JOB-400", "JOB-400")).rejects.toThrow("a git repository of its own");
    expect([mainLog()[0], existsSync(path.join(inner, "x")), (await workInfo("JOB-400")).unfinished, statusOf("JOB-400")]).toEqual([head, true, null, "review"]);
    git(base, "clone", "-q", inner, "moved-out");
    rmSync(inner, {recursive: true});
    await mergeWork("JOB-400", "JOB-400");
    expect(git(root, "ls-tree", "--name-only", "main")).not.toContain("inner");
  });

  it("lands nothing while a hook left changes, then takes them in", async () => {
    const folder = await work("JOB-401");
    hook("pre-commit", "echo formatted > JOB-401.txt");
    const head = mainLog()[0];
    await expect(mergeWork("JOB-401", "JOB-401")).rejects.toThrow("by a git hook or someone else: JOB-401.txt");
    expect([mainLog()[0], statusOf("JOB-401"), (await workInfo("JOB-401")).unfinished]).toEqual([head, "review", null]);
    await mergeWork("JOB-401", "JOB-401");
    expect([mainLog().slice(0, 2), git(root, "show", "main:JOB-401.txt")]).toEqual([["JOB-401", head], "formatted"]);
    isGone("JOB-401", folder);
  });

  it("gives hooks the paths they ask for; a discard runs none of them", async () => {
    await work("JOB-402");
    hook("pre-commit", "git diff --cached --name-only -- '*.new' | grep . && exit 1; exit 0");
    await expect(mergeWork("JOB-402", "JOB-402")).rejects.toThrow("JOB-402.new");
    hook("prepare-commit-msg", "exit 1");
    const {ref} = await discardWork("JOB-402");
    expect(git(root, "show", `${ref}:JOB-402.new`)).toBe("uncommitted");
  });

  it("keeps the branch when somebody commits or writes in the folder at the last moment", async () => {
    const folder = await work("JOB-403");
    beforeRemove(`cd '${folder}' && git commit -q --allow-empty -m late`);
    await expect(mergeWork("JOB-403", "JOB-403")).rejects.toThrow("got new commits meanwhile");
    expect(git(root, "log", "-1", "--format=%s", "of/JOB-403")).toBe("late");
    const other = await work("JOB-404");
    git(root, "config", "status.showUntrackedFiles", "no");
    put(other, "ignored", "secret");
    expect(await closeInfo("JOB-404")).toMatchObject({uncommitted: ["JOB-404.new"], ignored: ["ignored"]});
    beforeRemove(`echo late > '${other}/late'`);
    await expect(discardWork("JOB-404")).rejects.toThrow("untracked");
    git(root, "config", "--unset", "status.showUntrackedFiles");
    const {ref} = await discardWork("JOB-404");
    expect(git(root, "show", `${ref}:late`)).toBe("late");
  });

  it("can still be discarded when the base is gone, merged or not", async () => {
    git(root, "checkout", "-qb", "feature");
    const [landed, untouched] = [await work("JOB-405"), await work("JOB-406")];
    git(root, "worktree", "lock", landed);
    await expect(mergeWork("JOB-405", "JOB-405")).rejects.toThrow("lock");
    git(root, "worktree", "unlock", landed);
    git(root, "checkout", "-q", "main");
    git(root, "merge", "-q", "feature");
    git(root, "branch", "-d", "feature");
    const info = await closeInfo("JOB-406");
    expect([closeBlock("merge", info, false), closeBlock("discard", info, false)]).toEqual(["main_elsewhere", null]);
    await expect(mergeWork("JOB-405", "JOB-405")).rejects.toThrow("not on feature");
    for (const [id, folder] of [["JOB-405", landed], ["JOB-406", untouched]]) {
      await discardWork(id);
      isGone(id, folder);
    }
  });

  it("names the discarded copy even when a failed merge kept the same commit", async () => {
    await work("JOB-407");
    put(root, "JOB-407.txt", "in the way\n");
    await expect(mergeWork("JOB-407", "JOB-407")).rejects.toThrow("JOB-407.txt");
    rmSync(path.join(root, "JOB-407.txt"));
    dieAfter(1);
    await expect(discardWork("JOB-407")).rejects.toThrow("the panel is dead");
    dieAfter("all");
    const {ref} = await discardWork("JOB-407");
    expect(git(root, "show", `${ref}:JOB-407.new`)).toBe("uncommitted");
  });

  it("does not take the base's files for the branch's own while a solved merge waits", async () => {
    const folder = await work("JOB-408");
    put(folder, "f", "branch\n");
    put(root, "f", "main\n");
    put(root, "other", "1\n");
    commitMain("main moves");
    expect(await mergeWork("JOB-408", "JOB-408")).toEqual({conflicts: ["f"]});
    git(folder, "add", "f");
    put(root, "other", "mine\n");
    expect((await closeInfo("JOB-408")).inTheWay).toEqual([]);
    await mergeWork("JOB-408", "JOB-408");
    expect(git(root, "status", "--porcelain", "other")).toBe("M other");
  });

  it("waits for a session that works in the folder in a terminal", async () => {
    const folder = await work("JOB-409");
    const [id, config] = ["11111111-2222-3333-4444-555555555555", path.join(base, "home/.claude")];
    [transcriptsDir("~/.claude", folder), path.join(config, "sessions")].forEach((dir) => mkdirSync(dir, {recursive: true}));
    writeFileSync(path.join(transcriptsDir("~/.claude", folder), `${id}.jsonl`), "{}\n");
    const open = path.join(config, "sessions", `${process.pid}.json`);
    writeFileSync(open, JSON.stringify({sessionId: id}));
    for (const close of [() => mergeWork("JOB-409", "JOB-409"), () => discardWork("JOB-409")]) {
      await expect(close()).rejects.toThrow("in a terminal; close it first");
    }
    expect([existsSync(folder), (await workInfo("JOB-409")).unfinished, statusOf("JOB-409")]).toEqual([true, null, "review"]);
    rmSync(open);
    await discardWork("JOB-409");
    isGone("JOB-409", folder);
  });
});
