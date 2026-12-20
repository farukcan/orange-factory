import {existsSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import path from "node:path";
import {describe, expect, it} from "vitest";
import {closeBlock} from "../shared/closing";
import {card, commitMain, git, isGone, mainChanges, mainLog, put, realGit, root, statusOf, work} from "./closing-repo";

// Past 100 lines on purpose: one repository goes through every way a merge can end.
const {mergeWork} = await import("../server/work/merge");
const {discardWork} = await import("../server/work/discard");
const {closeInfo} = await import("../server/work/close-info");
const {LEFTOVER_SUBJECT} = await import("../server/work/finish");
const {workInfo} = await import("../server/work/info");
const {workReview} = await import("../server/work/review");

describe("merging a card's branch", () => {
  it("puts it on the base as one commit and leaves nothing but the hidden ref", async () => {
    const folder = await work("JOB-001");
    put(folder, "ignored", "secret");
    put(root, "f", "a\nb\nmine\n");
    expect(await closeInfo("JOB-001")).toEqual({base: "main", unfinished: null, secured: false, mainBranch: "main", onOwnBranch: true, hasChanges: true, commits: ["work on JOB-001"],
      uncommitted: ["JOB-001.new"], ignored: ["ignored"], conflicts: [], inTheWay: [], discardRef: "refs/orange-factory/discarded/JOB-001"});
    expect(await mergeWork("JOB-001", "One thing (JOB-001)\n\n- detail")).toEqual({conflicts: []});
    expect(mainLog()).toEqual(["One thing (JOB-001)", "first"]);
    expect(git(root, "show", "--name-only", "--format=%b", "main").split("\n").sort()).toEqual(["", "", "- detail", "JOB-001.new", "JOB-001.txt"]);
    expect(mainChanges()).toBe("M f");
    git(root, "checkout", "-q", "f");
    expect(card("JOB-001")).toMatch(/status: done[^]*panel: review → done · work\.merge/);
    expect(git(root, "show", "refs/orange-factory/merged/JOB-001:JOB-001.new")).toBe("uncommitted");
    isGone("JOB-001", folder);
    await expect(closeInfo("JOB-001")).rejects.toMatchObject({status: 404});
  });

  it("stops in the worktree on a conflict and goes on once it is solved", async () => {
    const folder = await work("JOB-004");
    put(folder, "f", "a\nbranch\nc\n");
    put(root, "f", "a\nmain\nc\n");
    put(root, "other", "from main\n");
    commitMain("main moves");
    expect(await mergeWork("JOB-004", "JOB-004")).toEqual({conflicts: ["f"]});
    expect(await mergeWork("JOB-004", "JOB-004")).toEqual({conflicts: ["f"]});
    expect([mainLog()[0], mainChanges(), statusOf("JOB-004")]).toEqual(["main moves", "", "review"]);
    const info = await closeInfo("JOB-004");
    expect([info.conflicts, info.unfinished, closeBlock("merge", info, false), closeBlock("discard", info, false)]).toEqual([["f"], null, "conflicts", null]);
    // What the base brought is not the branch's change.
    expect((await workReview("JOB-004")).files.map((file) => file.path)).toEqual(["JOB-004.new", "JOB-004.txt", "f"]);
    put(folder, "f", "a\nboth\nc\n");
    git(folder, "add", "f");
    expect(await mergeWork("JOB-004", "JOB-004")).toEqual({conflicts: []});
    expect([mainLog()[0], git(root, "show", "main:f")]).toEqual(["JOB-004", "a\nboth\nc"]);
  });

  it("tells a branch with only the panel's commit from one without changes", async () => {
    const folder = await work("JOB-012");
    git(folder, "add", "-A");
    git(folder, "commit", "-q", "--amend", "-m", LEFTOVER_SUBJECT);
    expect(await closeInfo("JOB-012")).toMatchObject({commits: [], uncommitted: [], hasChanges: true});
    git(folder, "reset", "-q", "--hard", "main");
    expect((await closeInfo("JOB-012")).hasChanges).toBe(false);
    const head = mainLog()[0];
    await mergeWork("JOB-012", "nothing");
    expect([mainLog()[0], statusOf("JOB-012")]).toEqual([head, "done"]);
    isGone("JOB-012", folder);
  });

  it("changes nothing when the main folder is elsewhere or has the same files open", async () => {
    const folder = await work("JOB-005");
    const refused = async (reason: string): Promise<void> => {
      const head = mainLog()[0];
      await expect(mergeWork("JOB-005", "JOB-005")).rejects.toThrow(reason);
      expect([mainLog()[0], statusOf("JOB-005"), (await workInfo("JOB-005")).unfinished, existsSync(folder)]).toEqual([head, "review", null, true]);
    };
    git(root, "checkout", "-qb", "elsewhere");
    expect(closeBlock("merge", await closeInfo("JOB-005"), false)).toBe("main_elsewhere");
    await refused("the main folder is on elsewhere");
    git(root, "checkout", "-q", "main");
    put(root, "JOB-005.txt", "mine\n");
    expect((await closeInfo("JOB-005")).inTheWay).toEqual(["JOB-005.txt"]);
    await refused("JOB-005.txt");
    expect(readFileSync(path.join(root, "JOB-005.txt"), "utf8")).toBe("mine\n");
    rmSync(path.join(root, "JOB-005.txt"));
    // A file the main folder ignores: git would overwrite it unasked.
    put(root, "ignored", "mine");
    put(folder, "ignored", "theirs");
    git(folder, "add", "-f", "ignored");
    await refused("ignored");
    expect(readFileSync(path.join(root, "ignored"), "utf8")).toBe("mine");
    rmSync(path.join(root, "ignored"));
    git(folder, "checkout", "-qb", "detour");
    expect(closeBlock("merge", await closeInfo("JOB-005"), false)).toBe("other_branch");
    await refused("is on detour");
    await expect(discardWork("JOB-005")).rejects.toThrow("is on detour");
    git(folder, "checkout", "-q", "of/JOB-005");
    await mergeWork("JOB-005", "JOB-005");
    git(root, "rm", "-qf", "ignored");
    git(root, "commit", "-qm", "clean up");
  });

  it("lands two at once one after the other, and refuses the same one twice", async () => {
    await Promise.all([work("JOB-006"), work("JOB-007")]);
    const same = mergeWork("JOB-006", "JOB-006");
    const results = await Promise.allSettled([same, mergeWork("JOB-007", "JOB-007"), mergeWork("JOB-006", "twice")]);
    expect(results.map((result) => result.status)).toEqual(["fulfilled", "fulfilled", "rejected"]);
    expect(mainLog().slice(0, 2)).toEqual(["JOB-007", "JOB-006"]);
    expect([statusOf("JOB-006"), statusOf("JOB-007")]).toEqual(["done", "done"]);
  });

  it("never undoes a commit that reached the base meanwhile", async () => {
    const folder = await work("JOB-008");
    put(root, "early", "1\n");
    commitMain("before the merge");
    // The base moves right after it was merged into the worktree.
    const hook = path.join(root, ".git/hooks/post-merge");
    writeFileSync(hook, `#!/bin/sh\nrm '${hook}'\ncd '${root}' && unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE && echo 2 > late && '${realGit}' add late && '${realGit}' commit -qm late\n`, {mode: 0o755});
    await expect(mergeWork("JOB-008", "JOB-008")).rejects.toThrow("fast-forward");
    expect([mainLog()[0], existsSync(folder), (await workInfo("JOB-008")).unfinished]).toEqual(["late", true, null]);
    await mergeWork("JOB-008", "JOB-008");
    expect(git(root, "show", "main:late", "main:JOB-008.new")).toBe("2\nuncommitted");
  });

  it("stops on a failing hook or signature; a discard needs neither", async () => {
    const folder = await work("JOB-009");
    const hook = path.join(root, ".git/hooks/pre-commit");
    writeFileSync(hook, "#!/bin/sh\necho lint failed >&2\nexit 1\n", {mode: 0o755});
    await expect(mergeWork("JOB-009", "JOB-009")).rejects.toThrow("lint failed");
    rmSync(hook);
    git(folder, "add", "-A");
    git(folder, "commit", "-qm", "by hand");
    git(root, "config", "commit.gpgsign", "true");
    git(root, "config", "gpg.program", "/usr/bin/false");
    const head = mainLog()[0];
    await expect(mergeWork("JOB-009", "JOB-009")).rejects.toThrow("gpg failed");
    expect([mainLog()[0], statusOf("JOB-009"), existsSync(folder)]).toEqual([head, "review", true]);
    writeFileSync(hook, "#!/bin/sh\nexit 1\n", {mode: 0o755});
    put(folder, "last", "x\n");
    const {ref} = await discardWork("JOB-009");
    rmSync(hook);
    git(root, "config", "--unset", "commit.gpgsign");
    expect(git(root, "show", `${ref}:last`)).toBe("x");
  });
});
