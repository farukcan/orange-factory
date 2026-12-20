import {rmSync, writeFileSync} from "node:fs";
import path from "node:path";
import {describe, expect, it} from "vitest";
import {card, dieAfter, git, isGone, mainLog, root, statusOf, work} from "./closing-repo";

const {mergeWork} = await import("../server/work/merge");
const {discardWork} = await import("../server/work/discard");
const {closeInfo} = await import("../server/work/close-info");
const {workInfo} = await import("../server/work/info");

describe("discarding a card's branch", () => {
  it("keeps every copy readable and moves the card back", async () => {
    const first = await work("JOB-010");
    const head = mainLog()[0];
    expect(await discardWork("JOB-010")).toEqual({ref: "refs/orange-factory/discarded/JOB-010"});
    isGone("JOB-010", first);
    // Other content: the same commit made twice in one second would be one commit, kept once.
    writeFileSync(path.join(await work("JOB-010"), "JOB-010.new"), "second\n");
    expect((await closeInfo("JOB-010")).discardRef).toBe("refs/orange-factory/discarded/JOB-010-2");
    expect(await discardWork("JOB-010")).toEqual({ref: "refs/orange-factory/discarded/JOB-010-2"});
    expect(git(root, "show", "refs/orange-factory/discarded/JOB-010:JOB-010.new", "refs/orange-factory/discarded/JOB-010-2:JOB-010.new")).toBe("uncommitted\nsecond");
    expect([mainLog()[0], statusOf("JOB-010")]).toEqual([head, "todo"]);
  });

  it("is finished by running it again, wherever the panel died", {timeout: 60_000}, async () => {
    const steps = 20;
    for (let writes = 0; writes < steps; writes += 1) {
      const id = `JOB-${200 + writes}`;
      const folder = await work(id);
      dieAfter(writes);
      const died = await discardWork(id).then(() => false, () => true);
      dieAfter("all");
      if (!died) {
        expect(writes).toBeGreaterThan(4);
        return;
      }
      expect([id, (await workInfo(id)).unfinished]).toEqual([id, writes === 0 ? null : "discard"]);
      const ref = `refs/orange-factory/discarded/${id}`;
      expect(await discardWork(id)).toEqual({ref});
      expect([git(root, "show", `${ref}:${id}.new`), statusOf(id)]).toEqual(["uncommitted", "todo"]);
      isGone(id, folder);
    }
    expect.unreachable(`still dying after ${steps} writes`);
  });

  it("does not commit what git had begun to delete, nor let a merge do it", async () => {
    const folder = await work("JOB-011");
    git(root, "worktree", "lock", folder);
    await expect(discardWork("JOB-011")).rejects.toThrow("lock");
    git(root, "worktree", "unlock", folder);
    rmSync(path.join(folder, "JOB-011.txt"));
    await expect(mergeWork("JOB-011", "JOB-011")).rejects.toThrow("finish the discard");
    const {ref} = await discardWork("JOB-011");
    expect(git(root, "show", `${ref}:JOB-011.txt`)).toBe("committed");
    isGone("JOB-011", folder);
  });

  it("leaves a card alone whose class has no map", async () => {
    await work("PLN-001");
    const text = card("PLN-001");
    await discardWork("PLN-001");
    await work("PLN-001");
    await mergeWork("PLN-001", "PLN-001");
    expect(card("PLN-001")).toBe(text);
  });
});
