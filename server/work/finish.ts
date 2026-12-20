import path from "node:path";
import type {Closing} from "../../shared/closing.js";
import type {Card, CardClass} from "../../shared/cards.js";
import {applyWork} from "../cards/work.js";
import {repo, repoAt} from "../git/repo.js";
import {checkoutRun, readRun, writeRun} from "../git/runs.js";
import {fail} from "../http.js";
import {sessionLiveness} from "../sessions/liveness.js";
import {closeOthers} from "../sessions/manager.js";
import {allTranscripts} from "../sessions/transcript.js";
import {isMerging, newContent} from "./changes.js";
import {requireState, type WorkState} from "./closing.js";
import {requireNoInnerRepo} from "./inner-repo.js";
import {branchTip, isKept} from "./kept.js";
import {forgetFolders} from "./worktrees.js";

/** The steps a merge and a discard share: freeing the worktree, committing what is in it, and the clean-up at the end. */

/** The commit that takes in what the session left uncommitted; only the hidden ref ever shows it. Worded to pass a conventional-commit hook. */
export const LEFTOVER_SUBJECT = "chore: commit what the session left uncommitted";

/** Closes the panel's waiting session there; refused while one works, in the panel or in a terminal. */
export const freeWorktree = async (folder: string): Promise<void> => {
  await closeOthers(folder, null);
  const ids = (await allTranscripts()).filter((found) => found.folder.path === folder).map((found) => path.basename(found.path, ".jsonl"));
  const open = await Promise.all(ids.map(async (id) => await sessionLiveness(id) === "terminal_active"));
  if (open.includes(true)) {
    fail(409, `session ${ids[open.indexOf(true)]} works in ${folder} in a terminal; close it first`);
  }
};

/** Commits everything that is not ignored, with `commit` (the git command, without its message). A solved conflict is committed as the merge it belongs to. */
export const commitLeftovers = async (folder: string, commit: string[]): Promise<void> => {
  const git = repoAt(folder);
  await git.write(checkoutRun(["add", "-A"]));
  await requireNoInnerRepo(folder);
  const staged = (await git.read(readRun(["diff", "--cached", "--name-only", "HEAD"]))).stdout;
  if (staged !== "" || await isMerging(folder)) {
    await git.write(checkoutRun([...commit, "-q", "-m", LEFTOVER_SUBJECT]));
  }
};

/** What a hook wrote after the commit (a formatter, a stamp file) would stay behind when the rest lands, and keep git from deleting the folder. */
export const requireAllCommitted = async (folder: string): Promise<void> => {
  const files = await newContent(folder);
  if (files.length > 0) {
    fail(409, `changed in ${folder} after the commit, by a git hook or someone else: ${files.slice(0, 10).join(", ")}${files.length > 10 ? ", …" : ""}; look at it, then merge again to take it in`);
  }
};

/** Git refuses to delete a folder with anything uncommitted in it, whatever the user's status.showUntrackedFiles says. Only one it began to delete itself is forced: files missing, nothing new. */
const removeWorktree = async ({worktree, folder}: WorkState): Promise<void> => {
  if (worktree === null) {
    return;
  }
  const missing = folder === null ? "" : (await repoAt(folder).read(readRun(["diff", "--name-only", "--diff-filter=D", "HEAD"]))).stdout;
  const force = folder !== null && missing !== "" && (await newContent(folder)).length === 0;
  await repo.write(checkoutRun(["-c", "status.showUntrackedFiles=normal", "worktree", "remove", ...(force ? ["--force"] : []), worktree.path]));
};

const requireKept = async (action: Closing, branch: string): Promise<void> => {
  const tip = await branchTip(branch);
  if (tip === null || !await isKept(action, tip)) {
    fail(409, `${branch} got new commits meanwhile, so it was not deleted; look at them, then ${action} again`);
  }
};

/**
 * The last steps: the card, the worktree, the branch. The branch goes last, so until then the card shows that something is left.
 * shortcut: cut off after the card moved, a second run moves it on if the map goes on from there (`{doing: review, review: done}`); note the move in git config once a project has such a map.
 */
export const finishClosing = async (cardId: string, {card, cls}: {card: Card; cls: CardClass}, action: Closing): Promise<void> => {
  const state = await requireState(cardId);
  await requireKept(action, state.branch);
  if (state.folder !== null) {
    await freeWorktree(state.folder);
  }
  await applyWork(cls, card.path, action);
  await removeWorktree(state);
  forgetFolders();
  // Again: until the folder was gone somebody could commit in it.
  await requireKept(action, state.branch);
  await repo.write(writeRun(["branch", "-D", state.branch], null));
};
