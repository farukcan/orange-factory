import {readdir} from "node:fs/promises";
import path from "node:path";
import type {Worktree} from "../../shared/work.js";
import {claudeConfigDirs, transcriptsDir} from "../claude/config.js";
import {ROOT} from "../config.js";
import {statOrNull} from "../fs-utils.js";
import {GitCommandError} from "../git/errors.js";
import {repo} from "../git/repo.js";
import {readRun} from "../git/runs.js";
import {branchOf, CARD_ID, cardOfWorktree, WORKTREES_DIR, worktreeDir} from "./paths.js";

/**
 * The folders this project's sessions run in: the project itself, its git worktrees, and the
 * worktrees of the panel that are gone (their transcripts remain). Read from git and from the
 * transcript folders' names; the panel keeps no list of its own. Past 100 lines on purpose: every
 * reader of these folders shares the one cache.
 */

/** `worktree`: null for the project's main folder. */
export type SessionFolder = {path: string; worktree: Worktree | null};

export const MAIN_FOLDER: SessionFolder = {path: ROOT, worktree: null};

/** `git worktree list --porcelain`: the main folder first, one block per worktree. Pure. */
export const parseWorktrees = (stdout: string): {path: string; branch: string | null}[] =>
  stdout.split("\n\n").map((block) => block.split("\n")).filter((lines) => lines[0].startsWith("worktree "))
    .map((lines) => ({
      path: lines[0].slice("worktree ".length),
      branch: lines.find((line) => line.startsWith("branch "))?.slice("branch refs/heads/".length) ?? null,
    }));

/** A folder without git, or a machine without it: no worktrees, not an error. */
const withoutGit = (error: unknown): boolean => error instanceof GitCommandError
  && (error.detail.includes("not a git repository") || (error.exitCode === null && error.message.includes("ENOENT")));

/** Every folder of the repository, the main one first; empty without git. */
export const repoFolders = async (): Promise<{path: string; branch: string | null}[]> => {
  try {
    return parseWorktrees((await repo.read(readRun(["worktree", "list", "--porcelain"]))).stdout);
  } catch (error) {
    if (withoutGit(error)) {
      return [];
    }
    throw error;
  }
};

/**
 * What `git config` notes about each of the panel's branches: `ofbase`, the branch it was opened from (work/open.ts
 * writes it); `ofclosing`, a merge or discard under way (work/closing.ts). Git deletes both with the branch.
 */
export const branchNotes = async (note: "ofbase" | "ofclosing"): Promise<Map<string, string>> => {
  // Exits 1 when no key matches; -z keeps "key\nvalue" pairs apart.
  const {stdout} = await repo.read({...readRun(["config", "-z", "--get-regexp", `^branch\\.of/.*\\.${note}$`]), okCodes: [0, 1]});
  return new Map(stdout.split("\0").filter((entry) => entry !== "").map((entry) => {
    const [key, value] = entry.split("\n");
    return [key.slice("branch.".length, -`.${note}`.length), value];
  }));
};

export const listWorktrees = async (): Promise<Worktree[]> => {
  const [main, ...others] = await repoFolders();
  // A panel opened below the repository's top, or in a worktree of it, is about that folder alone.
  if (main?.path !== ROOT || others.length === 0) {
    return [];
  }
  const baseOf = await branchNotes("ofbase");
  return Promise.all(others.map(async ({path: folder, branch}) => {
    const cardId = cardOfWorktree(folder, branch);
    return {path: folder, branch, cardId, base: cardId === null ? null : baseOf.get(branchOf(cardId)) ?? null, present: await statOrNull(folder) !== null};
  }));
};

/** Cards whose worktree is gone but whose transcripts some account still has. */
const closedCards = async (): Promise<string[]> => {
  const projects = claudeConfigDirs().map((configDir) => transcriptsDir(configDir, WORKTREES_DIR));
  const names = await Promise.all(projects.map(async (prefix) => {
    const dir = path.dirname(prefix);
    return await statOrNull(dir) === null ? [] : (await readdir(dir))
      .filter((name) => name.startsWith(`${path.basename(prefix)}-`)).map((name) => name.slice(path.basename(prefix).length + 1));
  }));
  return [...new Set(names.flat())].filter((name) => CARD_ID.test(name));
};

/** The project's own sessions never needed git, so a git that fails (no Xcode license, a folder it does not trust) must not hide them. */
const worktreesIfGitWorks = async (): Promise<Worktree[]> => {
  try {
    return await listWorktrees();
  } catch (error) {
    console.warn("cannot list the git worktrees; their sessions are read-only until git works", {error: (error as Error).message});
    return [];
  }
};

const readFolders = async (): Promise<SessionFolder[]> => {
  const [worktrees, closed] = await Promise.all([worktreesIfGitWorks(), closedCards()]);
  const gone = closed.filter((id) => !worktrees.some((worktree) => worktree.path === worktreeDir(id)))
    .map((id): Worktree => ({path: worktreeDir(id), branch: branchOf(id), cardId: id, base: null, present: false}));
  return [MAIN_FOLDER, ...[...worktrees, ...gone].map((worktree) => ({path: worktree.path, worktree}))];
};

// Every open view polls through here each second: git is asked at most this often.
const FRESH_MS = 2000;
let cached: {at: number; folders: Promise<SessionFolder[]>} | null = null;

export const sessionFolders = (): Promise<SessionFolder[]> => {
  if (cached === null || Date.now() - cached.at > FRESH_MS) {
    cached = {at: Date.now(), folders: readFolders()};
  }
  return cached.folders;
};

/** After the panel opened or removed a worktree: the next look asks git again. */
export const forgetFolders = (): void => {
  cached = null;
};
