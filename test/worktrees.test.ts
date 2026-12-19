import {execFileSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, beforeEach, describe, expect, it, vi} from "vitest";

// A throwaway repository as the project and a throwaway home for its worktrees, set before config.ts and paths.ts are
// imported. Past 100 lines on purpose: the cases share that one repository.
const before = {cwd: process.cwd(), home: process.env.HOME};
const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-work-")));
const root = path.join(base, "project");
const home = path.join(base, "home");
mkdirSync(path.join(root, ".orange-factory"), {recursive: true});
mkdirSync(home);
process.chdir(root);
process.env.HOME = home;

const git = (cwd: string, ...args: string[]): string => execFileSync("git", args, {cwd, encoding: "utf8"}).trim();
git(root, "init", "-q", "-b", "main");
git(root, "config", "user.name", "Test");
git(root, "config", "user.email", "test@example.com");

const {repo} = await import("../server/git/repo");
const {openWorktree} = await import("../server/work/open");
const {workInfo} = await import("../server/work/info");
const {forgetFolders, listWorktrees, MAIN_FOLDER, parseWorktrees, sessionFolders} = await import("../server/work/worktrees");
const {changedCount} = await import("../server/work/changes");
const {startPlanned} = await import("../server/sessions/start-request");
const {WORKTREES_DIR, worktreeDir} = await import("../server/work/paths");

const setup = (command: string | null): void => writeFileSync(path.join(root, ".orange-factory/config.yaml"),
  `installed: {}\n${command === null ? "" : `worktree: {setup: ${JSON.stringify(command)}}\n`}`);

beforeEach(() => setup(null));
afterAll(() => {
  process.chdir(before.cwd);
  process.env.HOME = before.home;
  rmSync(base, {recursive: true, force: true});
});

describe("worktrees", () => {
  it("says why a repository without a commit cannot open one", async () => {
    expect((await workInfo("JOB-001")).blocked).toBe("no_commit");
    await expect(openWorktree("JOB-001")).rejects.toMatchObject({status: 409});
    writeFileSync(path.join(root, "a.txt"), "a\n");
    git(root, "add", "a.txt");
    git(root, "commit", "-qm", "first");
    expect(await workInfo("JOB-001")).toMatchObject({blocked: null, base: "main", open: false, createsHome: true, path: worktreeDir("JOB-001")});
  });

  it("opens one outside the project, runs the setup once and reuses it", async () => {
    setup('echo run >> setup.log && echo "$ORANGE_FACTORY_ROOT" > root.txt');
    const opened = await openWorktree("JOB-001");
    expect(opened).toEqual({path: worktreeDir("JOB-001"), branch: "of/JOB-001", cardId: "JOB-001", base: "main", present: true});
    expect(WORKTREES_DIR.startsWith(path.join(home, ".orange-factory/worktrees/project-"))).toBe(true);
    expect(await openWorktree("JOB-001")).toEqual(opened);
    expect(readFileSync(path.join(opened.path, "setup.log"), "utf8")).toBe("run\n");
    expect(readFileSync(path.join(opened.path, "root.txt"), "utf8").trim()).toBe(root);
    expect(git(root, "status", "--porcelain")).toBe("?? .orange-factory/");
    expect(await workInfo("JOB-001")).toMatchObject({open: true, createsHome: false});
  });

  it("refuses an agent whose file the worktree does not have: Claude Code would run without it and not say so", async () => {
    mkdirSync(path.join(root, ".claude/agents"), {recursive: true});
    writeFileSync(path.join(root, ".claude/agents/new.md"), "---\nname: fresh\n---\n");
    const worktree = await openWorktree("JOB-001");
    const request = {configDir: "~/.claude", model: "haiku", agent: "fresh", permissionMode: "auto", effort: null, prompt: "x", resumeId: null} as const;
    await expect(startPlanned(request, {configDir: "~/.claude", folder: {path: worktree.path, worktree}, cardId: "JOB-001", move: null}, "http://127.0.0.1:1"))
      .rejects.toMatchObject({status: 409, message: expect.stringContaining("the agent fresh is not in")});
    rmSync(path.join(root, ".claude"), {recursive: true});
  });

  it("leaves nothing behind when the setup fails, and shows its output", async () => {
    setup("echo broken >&2; exit 3");
    await expect(openWorktree("JOB-002")).rejects.toMatchObject({status: 422, message: expect.stringMatching(/exited with 3[^]*broken/)});
    expect(existsSync(worktreeDir("JOB-002"))).toBe(false);
    expect(git(root, "branch", "--list", "of/JOB-002")).toBe("");
    expect(await listWorktrees()).toHaveLength(1);
  });

  it("runs the setup again in a worktree whose setup never finished", async () => {
    git(root, "worktree", "add", "-q", "-b", "of/JOB-003", worktreeDir("JOB-003"));
    setup("echo run > setup.log");
    expect(await openWorktree("JOB-003")).toMatchObject({base: "main"});
    expect(existsSync(path.join(worktreeDir("JOB-003"), "setup.log"))).toBe(true);
  });

  it("opens the branch again after its folder was deleted by hand, with the base it had", async () => {
    git(worktreeDir("JOB-003"), "-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", "kept");
    rmSync(worktreeDir("JOB-003"), {recursive: true});
    git(root, "switch", "-q", "-c", "other");
    expect((await openWorktree("JOB-003")).base).toBe("main");
    expect(git(worktreeDir("JOB-003"), "log", "-1", "--format=%s")).toBe("kept");
    git(root, "switch", "-q", "main");
  });

  it("refuses a second start while the first is still opening it", async () => {
    setup("sleep 0.3");
    const first = openWorktree("JOB-004");
    await expect(openWorktree("JOB-004")).rejects.toMatchObject({status: 409});
    await first;
  });

  it("counts committed, uncommitted and untracked files against the base, not ignored ones", async () => {
    const worktree = await openWorktree("JOB-005");
    expect(await changedCount(worktree)).toBe(0);
    writeFileSync(path.join(worktree.path, ".gitignore"), "secret\n");
    writeFileSync(path.join(worktree.path, "secret"), "x");
    git(worktree.path, "add", ".gitignore");
    git(worktree.path, "commit", "-qm", "committed");
    writeFileSync(path.join(worktree.path, "a.txt"), "changed\n");
    writeFileSync(path.join(worktree.path, "yeni dosya ş.txt"), "new\n");
    expect(await changedCount(worktree)).toBe(3);
    // The base moving on does not count as this branch's change.
    writeFileSync(path.join(root, "main.txt"), "m\n");
    git(root, "add", "main.txt");
    git(root, "commit", "-qm", "main moves");
    expect(await changedCount(worktree)).toBe(3);
  });

  it("lists worktrees the panel did not open without a card", async () => {
    git(root, "worktree", "add", "-q", "-b", "feature", path.join(base, "by hand"));
    expect((await listWorktrees()).find((worktree) => worktree.branch === "feature")).toEqual(
      {path: path.join(base, "by hand"), branch: "feature", cardId: null, base: null, present: true});
  });

  it("is blocked on a detached HEAD, except for a worktree that is ready", async () => {
    git(root, "switch", "-q", "--detach");
    expect((await workInfo("JOB-009")).blocked).toBe("detached_head");
    expect((await workInfo("JOB-001")).blocked).toBeNull();
    expect(await openWorktree("JOB-001")).toMatchObject({cardId: "JOB-001", base: "main"});
    git(root, "switch", "-q", "main");
  });

  it("stays the card's when a session leaves its branch", async () => {
    git(worktreeDir("JOB-001"), "switch", "-q", "-c", "detour");
    expect(await openWorktree("JOB-001")).toMatchObject({cardId: "JOB-001", base: "main", branch: "detour"});
    git(worktreeDir("JOB-001"), "switch", "-q", "--detach");
    expect(await openWorktree("JOB-001")).toMatchObject({cardId: "JOB-001", base: "main", branch: null});
    git(worktreeDir("JOB-001"), "switch", "-q", "of/JOB-001");
  });

  it("removes what a failed checkout left, and never a folder that was there before", async () => {
    const hook = path.join(root, ".git/hooks/post-checkout");
    mkdirSync(path.dirname(hook), {recursive: true});
    writeFileSync(hook, "#!/bin/sh\nexit 1\n", {mode: 0o755});
    await expect(openWorktree("JOB-006")).rejects.toThrow();
    rmSync(hook);
    expect(existsSync(worktreeDir("JOB-006"))).toBe(false);
    expect(git(root, "branch", "--list", "of/JOB-006")).toBe("");
    mkdirSync(worktreeDir("JOB-006"));
    writeFileSync(path.join(worktreeDir("JOB-006"), "mine.txt"), "x");
    await expect(openWorktree("JOB-006")).rejects.toMatchObject({status: 409});
    expect(existsSync(path.join(worktreeDir("JOB-006"), "mine.txt"))).toBe(true);
  });

  it("still lists the project's own sessions when git fails", async () => {
    const read = vi.spyOn(repo, "read").mockRejectedValue(new Error("You have not agreed to the Xcode license"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    forgetFolders();
    expect(await sessionFolders()).toEqual([MAIN_FOLDER]);
    expect(warn).toHaveBeenCalledOnce();
    forgetFolders();
    read.mockRestore();
    warn.mockRestore();
  });

  it("reads branches and a detached worktree from the porcelain list", () => {
    expect(parseWorktrees("worktree /p\nHEAD 1\nbranch refs/heads/main\n\nworktree /w x\nHEAD 2\ndetached\n\n"))
      .toEqual([{path: "/p", branch: "main"}, {path: "/w x", branch: null}]);
  });
});
