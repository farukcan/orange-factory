import {execFileSync} from "node:child_process";
import {chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";
import type {Card, CardClass} from "../shared/cards";
import {foldedBy, listOnly, type ReviewFile} from "../shared/review";
import {leftOpen, outsideFlow} from "../web/src/work/card-work";

// A throwaway repository and home, set before config.ts and paths.ts are imported. Past 100 lines on purpose: every kind
// of change is made once, in one worktree.
const before = {cwd: process.cwd(), home: process.env.HOME};
const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-review-")));
const root = path.join(base, "project");
mkdirSync(path.join(root, "keys"), {recursive: true});
mkdirSync(path.join(base, "home"));
process.chdir(root);
process.env.HOME = path.join(base, "home");

const git = (cwd: string, ...args: string[]): string => execFileSync("git", args, {cwd, encoding: "utf8"}).trim();
const lines = (count: number, text: string): string => Array.from({length: count}, (_, i) => `${text} ${i}\n`).join("");
git(root, "init", "-q", "-b", "main");
git(root, "config", "user.name", "Test");
git(root, "config", "user.email", "test@example.com");
for (const [name, text] of Object.entries({"mod.txt": "a\nb\n", "crlf.txt": "x\ny\n", "eski ad.txt": lines(30, "row"), "gone.txt": "1\n2\n3\n", "kind.txt": "t\n",
  "run.sh": "run\n", "lock.json": "1\n", ".gitattributes": "lock.json -diff\n", ".gitignore": "ignored\n", "keys/.env": "SECRET=1\n"})) {
  writeFileSync(path.join(root, name), text);
}
writeFileSync(path.join(root, "pic.bin"), Buffer.from([0, 1, 2]));
git(root, "add", "-Af");
git(root, "commit", "-qm", "first");

const {openWorktree} = await import("../server/work/open");
const {workPatch, workReview} = await import("../server/work/review");
const {path: tree} = await openWorktree("JOB-001");
const at = (name: string): string => path.join(tree, name);

afterAll(() => {
  process.chdir(before.cwd);
  process.env.HOME = before.home;
  rmSync(base, {recursive: true, force: true});
});

describe("the diff of a worktree", () => {
  it("is empty for a new one", async () => {
    expect(await workReview("JOB-001")).toMatchObject({base: "main", files: []});
  });

  it("lists every kind of change against the base, and leaves the session's index alone", async () => {
    writeFileSync(at("committed.txt"), "c\n");
    git(tree, "add", "committed.txt");
    git(tree, "commit", "-qm", "work");
    writeFileSync(at("mod.txt"), "a\nB\nc\n");
    writeFileSync(at("crlf.txt"), "x\r\ny\r\n");
    renameSync(at("eski ad.txt"), at("yeni é.txt"));
    rmSync(at("gone.txt"));
    rmSync(at("kind.txt"));
    symlinkSync("mod.txt", at("kind.txt"));
    symlinkSync("mod.txt", at("link"));
    chmodSync(at("run.sh"), 0o755);
    writeFileSync(at("lock.json"), "22\n");
    writeFileSync(at("pic.bin"), Buffer.from([0, 1, 2, 3]));
    writeFileSync(at("ignored"), "x");
    writeFileSync(at("keys/.env"), "SECRET=2\n");
    writeFileSync(at(":(top)1\t2\todd"), "x\n");
    // The base moving on is not this branch's change.
    writeFileSync(path.join(root, "main.txt"), "m\n");
    git(root, "add", "main.txt");
    git(root, "commit", "-qm", "main moves");
    const status = git(tree, "status", "--porcelain");

    const {files} = await workReview("JOB-001");
    const short = ({path: name, origPath, letter, added, deleted, oldSize, newSize}: ReviewFile): unknown[] => [origPath === null ? name : `${origPath} → ${name}`, letter, added, deleted, oldSize, newSize];
    expect(files.map(short).sort()).toEqual([
      [":(top)1\t2\todd", "A", 1, 0, null, 2],
      ["committed.txt", "A", 1, 0, null, 2],
      ["crlf.txt", "M", 2, 2, 4, 6],
      ["eski ad.txt → yeni é.txt", "R", 0, 0, 200, 200],
      ["gone.txt", "D", 0, 3, 6, null],
      ["keys/.env", "M", 1, 1, 9, 9],
      ["kind.txt", "T", 1, 1, 2, 7],
      ["link", "A", 1, 0, null, 7],
      ["lock.json", "M", null, null, 2, 3],
      ["mod.txt", "M", 2, 1, 4, 6],
      ["pic.bin", "M", null, null, 3, 4],
      ["run.sh", "M", 0, 0, 4, 4],
    ]);
    expect(files.filter((file) => file.eolOnly).map((file) => file.path)).toEqual(["crlf.txt"]);
    expect(files.filter((file) => file.hidden).map((file) => file.path)).toEqual(["keys/.env"]);
    expect(git(tree, "status", "--porcelain")).toBe(status);
  });

  it("gives one file's patch from the same snapshot, whatever the session wrote since", async () => {
    const {from, tree: snapshot} = await workReview("JOB-001");
    const patch = async (name: string) => workPatch("JOB-001", {from, tree: snapshot, path: name});
    const was = readFileSync(at("mod.txt"), "utf8");
    writeFileSync(at("mod.txt"), "later\n");
    expect((await patch("mod.txt")).text).toContain("@@ -1,2 +1,3 @@\n a\n-b\n+B\n+c");
    writeFileSync(at("mod.txt"), was);
    expect((await patch("yeni é.txt")).text).toContain("rename from eski ad.txt\nrename to yeni é.txt");
    expect((await patch("link")).text).toContain("new file mode 120000");
    expect((await patch(":(top)1\t2\todd")).text).toContain("+x");
  });

  it("never shows a hidden file, not even through its folder or a rename", async () => {
    const {from, tree: snapshot} = await workReview("JOB-001");
    const patch = async (name: string) => workPatch("JOB-001", {from, tree: snapshot, path: name});
    await expect(patch("keys/.env")).rejects.toMatchObject({status: 403});
    for (const name of ["keys", ".", "main.txt"]) {
      await expect(patch(name)).rejects.toMatchObject({status: 404});
    }
  });

  it("lists a change too large for rename detection, and cuts a patch over 512 KB", async () => {
    git(tree, "config", "diff.renameLimit", "1");
    for (const i of [1, 2, 3]) {
      writeFileSync(at(`new${i}.txt`), lines(40, `n${i}`));
    }
    rmSync(at("mod.txt"));
    writeFileSync(at("big.txt"), lines(40_000, "a long enough line"));
    const {from, tree: snapshot, files} = await workReview("JOB-001");
    expect(files.filter((file) => file.letter === "D").map((file) => file.path).sort()).toEqual(["gone.txt", "mod.txt"]);
    expect(foldedBy(files.find((file) => file.path === "big.txt")!)).toBe("large");
    const {text, truncated} = await workPatch("JOB-001", {from, tree: snapshot, path: "big.txt"});
    expect([text.length, truncated]).toEqual([512 * 1024, true]);
  });

  it("never shows what a hidden file held once it is renamed or its folder is replaced, and shows a folder that became a file", async () => {
    const {path: other} = await openWorktree("JOB-003");
    renameSync(path.join(other, "keys/.env"), path.join(other, "plain.txt"));
    rmSync(path.join(other, "keys"), {recursive: true});
    const first = await workReview("JOB-003");
    const plain = first.files.find((file) => file.path === "plain.txt");
    expect([plain?.origPath, plain?.hidden]).toEqual(["keys/.env", true]);
    await expect(workPatch("JOB-003", {...first, path: "plain.txt"})).rejects.toMatchObject({status: 403});
    writeFileSync(path.join(other, "keys"), "was a folder\n");
    const second = await workReview("JOB-003");
    await expect(workPatch("JOB-003", {...second, path: "keys"})).rejects.toMatchObject({status: 403});
    mkdirSync(path.join(other, "pkg"));
    writeFileSync(path.join(other, "pkg/a.txt"), "a\n");
    git(other, "add", "-A");
    const withFolder = git(other, "write-tree");
    rmSync(path.join(other, "pkg"), {recursive: true});
    writeFileSync(path.join(other, "pkg"), "now a file\n");
    const {tree: withFile} = await workReview("JOB-003");
    expect((await workPatch("JOB-003", {from: withFolder, tree: withFile, path: "pkg"})).text).toContain("+now a file");
  });

  it("sees an edit of the same size made in the second the index was written", async () => {
    const {path: other} = await openWorktree("JOB-004");
    const same = path.join(other, "gone.txt");
    // A past second, so that a copy made now is newer without waiting for the next one.
    const then = new Date((Math.floor(Date.now() / 1000) - 10) * 1000);
    writeFileSync(same, "4\n5\n6\n");
    utimesSync(same, then, then);
    git(other, "add", "gone.txt");
    utimesSync(git(other, "rev-parse", "--git-path", "index"), then, then);
    writeFileSync(same, "7\n8\n9\n");
    utimesSync(same, then, then);
    expect((await workPatch("JOB-004", {...await workReview("JOB-004"), path: "gone.txt"})).text).toContain("+7\n+8\n+9");
  });

  it("is refused for a card without an open worktree", async () => {
    await expect(workReview("JOB-002")).rejects.toMatchObject({status: 404});
  });
});

describe("what opens by itself", () => {
  const file = (change: Partial<ReviewFile>): ReviewFile =>
    ({path: "a", origPath: null, letter: "M", added: 1, deleted: 1, oldSize: 10, newSize: 10, eolOnly: false, hidden: false, ...change});

  it("closes a file past 1000 lines or 500 KB", () => {
    expect(foldedBy(file({added: 600, deleted: 400}))).toBeNull();
    expect(foldedBy(file({added: 601, deleted: 400}))).toBe("large");
    expect(foldedBy(file({newSize: 500 * 1024}))).toBeNull();
    expect(foldedBy(file({oldSize: 500 * 1024 + 1}))).toBe("large");
  });

  it("gives a hidden, deleted or binary file a row only", () => {
    expect(foldedBy(file({hidden: true, letter: "D"}))).toBe("hidden");
    expect(foldedBy(file({letter: "D", added: null}))).toBe("deleted");
    expect(foldedBy(file({added: null, deleted: null}))).toBe("binary");
  });

  it("opens nothing past 300 files or 20 000 lines", () => {
    const many = (count: number, change: Partial<ReviewFile>): ReviewFile[] => Array.from({length: count}, () => file(change));
    expect(listOnly(many(300, {}))).toBeNull();
    expect(listOnly(many(301, {}))).toBe("files");
    expect(listOnly(many(20, {added: 900, deleted: 100}))).toBeNull();
    expect(listOnly([...many(20, {added: 900, deleted: 100}), file({deleted: 0})])).toBe("lines");
  });
});

describe("a status outside the review's flow", () => {
  const cls = (work: object | null): CardClass => ({settings: {work}}) as unknown as CardClass;
  const card = (data: object): Card => ({data}) as unknown as Card;
  const flow = {field: "stage", start: {todo: "doing"}, review: {doing: "review"}, send_back: {review: "doing"}};

  it("is named, and nothing is said of a class whose cards the panel never moves", () => {
    expect(outsideFlow(cls(flow), card({stage: "doing"}))).toBeNull();
    expect(outsideFlow(cls(flow), card({stage: "review"}))).toBeNull();
    expect(outsideFlow(cls(flow), card({stage: "todo"}))).toBe("todo");
    expect(outsideFlow(cls(flow), card({}))).toBe("—");
    expect(outsideFlow(cls({field: "stage", start: {todo: "doing"}}), card({stage: "todo"}))).toBeNull();
    expect(outsideFlow(cls(null), card({stage: "todo"}))).toBeNull();
  });
});

describe("a finished card whose worktree is still open", () => {
  const cls = (work: object | null): CardClass => ({settings: {work}}) as unknown as CardClass;
  const card = (data: object): Card => ({data}) as unknown as Card;
  const flow = {field: "aşama", merge: {"bakılıyor": "bitti", acil: "yayında"}};

  it("is marked in every status a merge leads to, whatever its name", () => {
    expect(leftOpen(cls(flow), card({"aşama": "bitti"}), true)).toBe(true);
    expect(leftOpen(cls(flow), card({"aşama": "yayında"}), true)).toBe(true);
    expect(leftOpen(cls(flow), card({"aşama": "bakılıyor"}), true)).toBe(false);
    expect(leftOpen(cls(flow), card({status: "bitti"}), true)).toBe(false);
  });

  it("is not marked without a worktree or without a merge move", () => {
    expect(leftOpen(cls(flow), card({"aşama": "bitti"}), false)).toBe(false);
    expect(leftOpen(cls({field: "aşama", merge: null}), card({"aşama": "bitti"}), true)).toBe(false);
    expect(leftOpen(cls({field: "aşama", merge: null}), card({}), true)).toBe(false);
    expect(leftOpen(cls(null), card({"aşama": "bitti"}), true)).toBe(false);
  });
});
