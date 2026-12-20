import path from "node:path";
import type {Closing} from "../../shared/closing.js";
import type {Worktree} from "../../shared/work.js";
import {ROOT} from "../config.js";
import {statOrNull} from "../fs-utils.js";
import {repo} from "../git/repo.js";
import {writeRun} from "../git/runs.js";
import {fail} from "../http.js";
import {newContent} from "./changes.js";
import {branchExists, branchTip, contains, isKept} from "./kept.js";
import {branchOf} from "./paths.js";
import {branchNotes, listWorktrees, repoFolders} from "./worktrees.js";

/**
 * How far a card's merge or discard has come, read from git each time (MD-013): a panel that was closed
 * half way reads the same and goes on. The one thing noted is that it began, in git config as
 * `branch.of/<CARD>.ofclosing`: "discard", "merge", or "merge:<commit>" once the squash commit exists. Git
 * deletes the note with the branch, which is the last step.
 */

export type WorkState = {
  branch: string;
  tip: string;
  base: string;
  /** As git lists it; its folder may be gone already. */
  worktree: Worktree | null;
  /** The worktree's folder when git can work in it. */
  folder: string | null;
  unfinished: Closing | null;
  /** The work is on the base (merge) or under its hidden ref (discard), and nothing was done in the worktree since. */
  secured: boolean;
};

export const noteClosing = async (cardId: string, note: Closing | `merge:${string}`): Promise<void> =>
  void await repo.write(writeRun(["config", `branch.${branchOf(cardId)}.ofclosing`, note], null));

// 5: the note is not there.
export const dropNote = async (cardId: string): Promise<void> =>
  void await repo.write({...writeRun(["config", "--unset", `branch.${branchOf(cardId)}.ofclosing`], null), okCodes: [0, 5]});

const gitFile = (folder: string): string => path.join(folder, ".git");

/** Git deletes a worktree's `.git` file along with the rest; cut off there, it no longer knows the folder. Writes it again. */
export const repairWorktree = async (cardId: string): Promise<void> => {
  const worktree = (await listWorktrees()).find((candidate) => candidate.cardId === cardId && candidate.present);
  if (worktree !== undefined && await statOrNull(gitFile(worktree.path)) === null) {
    await repo.write(writeRun(["worktree", "repair"], null));
  }
};

const isSecured = async (note: string, {branch, tip, base, worktree, folder}: Omit<WorkState, "unfinished" | "secured">): Promise<boolean> => {
  const commit = /^merge:(.+)$/.exec(note)?.[1];
  // The base may be gone by now: deleted, or renamed.
  const arrived = commit === undefined ? note === "discard" : await branchExists(base) && await contains(`refs/heads/${base}`, commit);
  return arrived && await isKept(commit === undefined ? "discard" : "merge", tip)
    && (folder === null || (worktree?.branch === branch && (await newContent(folder)).length === 0));
};

/** Null when the card has no branch, or one whose setup never finished, and where the panel opens no worktrees. */
export const readState = async (cardId: string): Promise<WorkState | null> => {
  if ((await repoFolders())[0]?.path !== ROOT) {
    return null;
  }
  const branch = branchOf(cardId);
  const [tip, bases] = await Promise.all([branchTip(branch), branchNotes("ofbase")]);
  const base = bases.get(branch);
  if (tip === null || base === undefined) {
    return null;
  }
  const [worktrees, notes] = await Promise.all([listWorktrees(), branchNotes("ofclosing")]);
  const worktree = worktrees.find((candidate) => candidate.cardId === cardId) ?? null;
  const folder = worktree?.present === true && await statOrNull(gitFile(worktree.path)) !== null ? worktree.path : null;
  const note = notes.get(branch) ?? null;
  const place = {branch, tip, base, worktree, folder};
  const secured = note !== null && await isSecured(note, place);
  // A merge that had not landed needs its worktree: without one this is an ordinary branch again.
  const unfinished = note === "discard" ? "discard" : note !== null && (secured || worktree?.present === true) ? "merge" : null;
  return {...place, unfinished, secured};
};

export const requireState = async (cardId: string): Promise<WorkState> =>
  await readState(cardId) ?? fail(404, `${cardId} has no branch ${branchOf(cardId)} that is ready: nothing to merge or discard`);
