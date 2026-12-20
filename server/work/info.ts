import type {WorkInfo} from "../../shared/work.js";
import {readConfig} from "../catalog/config.js";
import {ROOT} from "../config.js";
import {statOrNull} from "../fs-utils.js";
import {readBase} from "./base.js";
import {isClaimed} from "./claim.js";
import {readState} from "./closing.js";
import {branchOf, STATE_HOME, worktreeDir} from "./paths.js";
import {listWorktrees} from "./worktrees.js";

/** What the card and its start dialog say about a card's worktree, open or not. */
export const workInfo = async (cardId: string): Promise<WorkInfo> => {
  const [worktrees, main, config, home, state] = await Promise.all([listWorktrees(), readBase(), readConfig(), statOrNull(STATE_HOME), readState(cardId)]);
  const worktree = worktrees.find((candidate) => candidate.cardId === cardId && candidate.present);
  return {
    root: ROOT,
    path: worktree?.path ?? worktreeDir(cardId),
    branch: worktree?.branch ?? branchOf(cardId),
    base: worktree?.base ?? main.base,
    open: worktree !== undefined,
    setup: config.worktree?.setup ?? null,
    createsHome: home === null,
    // One that is ready needs nothing of the main folder any more.
    blocked: (worktree?.base ?? null) === null ? main.blocked : null,
    unfinished: isClaimed(cardId) ? null : state?.unfinished ?? null,
  };
};
