import {rmSync} from "node:fs";
import path from "node:path";
import {describe, expect, it} from "vitest";
import {dieAfter, git, isGone, mainLog, openWorktree, put, root, statusOf, work} from "./closing-repo";

const {mergeWork} = await import("../server/work/merge");
const {discardWork} = await import("../server/work/discard");
const {closeInfo} = await import("../server/work/close-info");
const {workInfo} = await import("../server/work/info");

describe("a merge that was cut off", () => {
  it("is finished by running it again, wherever the panel died", {timeout: 60_000}, async () => {
    const steps = 20;
    for (let writes = 0; writes < steps; writes += 1) {
      const id = `JOB-${100 + writes}`;
      const folder = await work(id);
      const commits = mainLog().length;
      dieAfter(writes);
      const died = await mergeWork(id, id).then(() => false, () => true);
      dieAfter("all");
      if (!died) {
        expect(writes).toBeGreaterThan(8);
        return;
      }
      const {unfinished, open} = await workInfo(id);
      expect([id, unfinished]).toEqual([id, writes === 0 ? null : "merge"]);
      if (!open) {
        await expect(openWorktree(id)).rejects.toThrow("finish it on the card");
      }
      expect(await mergeWork(id, id)).toEqual({conflicts: []});
      expect([id, mainLog().length, statusOf(id)]).toEqual([id, commits + 1, "done"]);
      expect(git(root, "show", `main:${id}.txt`, `main:${id}.new`, `refs/orange-factory/merged/${id}:${id}.new`)).toBe("committed\nuncommitted\nuncommitted");
      isGone(id, folder);
    }
    expect.unreachable(`still dying after ${steps} writes`);
  });

  it("finishes a folder git had begun to delete, and takes new work in it as work", async () => {
    const cutOff = async (id: string): Promise<string> => {
      const folder = await work(id);
      git(root, "worktree", "lock", folder);
      await expect(mergeWork(id, id)).rejects.toThrow("lock");
      git(root, "worktree", "unlock", folder);
      expect(await closeInfo(id)).toMatchObject({unfinished: "merge", secured: true});
      rmSync(path.join(folder, "f"));
      return folder;
    };
    const half = await cutOff("JOB-002");
    rmSync(path.join(half, ".git"));
    await expect(discardWork("JOB-002")).rejects.toThrow("merged into main already");
    await mergeWork("JOB-002", "JOB-002");
    isGone("JOB-002", half);
    expect(git(root, "show", "main:f")).toBe("a\nb\nc");

    const again = await cutOff("JOB-003");
    git(again, "checkout", "-q", "f");
    put(again, "later", "more\n");
    expect((await closeInfo("JOB-003")).secured).toBe(false);
    await mergeWork("JOB-003", "JOB-003 again");
    expect(git(root, "show", "main:later")).toBe("more");
    expect(mainLog().slice(0, 2)).toEqual(["JOB-003 again", "JOB-003"]);
    isGone("JOB-003", again);
  });
});
