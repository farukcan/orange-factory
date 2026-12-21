import {createHash} from "node:crypto";
import {existsSync, realpathSync} from "node:fs";
import os from "node:os";
import path from "node:path";
import {ROOT} from "../config.js";

/**
 * Where a card's worktree lives and what its branch is called (MD-020): outside the project, so the
 * project's tools never scan it and it has its own dependencies. The only place that builds either.
 */

const HOME_DIR = path.join(realpathSync(os.homedir()), ".orange-factory");
// git and Claude Code both record the resolved path, so a ~/.orange-factory that is a link must be followed here too.
export const STATE_HOME = existsSync(HOME_DIR) ? realpathSync(HOME_DIR) : HOME_DIR;
/** A project's name under STATE_HOME; the hash keeps two projects whose folders share a name ("app") apart. */
export const projectKey = (root: string): string => `${path.basename(root)}-${createHash("sha256").update(root).digest("hex").slice(0, 8)}`;
export const WORKTREES_DIR = path.join(STATE_HOME, "worktrees", projectKey(ROOT));

export const CARD_ID = /^[A-Z][A-Z0-9]*-\d+$/;

export const worktreeDir = (cardId: string): string => path.join(WORKTREES_DIR, cardId);

const BRANCH_PREFIX = "of/";

export const branchOf = (cardId: string): string => `${BRANCH_PREFIX}${cardId}`;

/** The card a worktree belongs to; null for one the panel did not open. By its folder first: a session may switch branches or stop in a rebase. */
export const cardOfWorktree = (folder: string, branch: string | null): string | null => {
  const id = path.dirname(folder) === WORKTREES_DIR ? path.basename(folder)
    : branch?.startsWith(BRANCH_PREFIX) === true ? branch.slice(BRANCH_PREFIX.length) : "";
  return CARD_ID.test(id) ? id : null;
};
