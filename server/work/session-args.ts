import path from "node:path";
import type {Worktree} from "../../shared/work.js";
import {loadCardIndex} from "../cards/load.js";
import {ROOT} from "../config.js";
import {repo} from "../git/repo.js";
import {readRun} from "../git/runs.js";
import {settingsIn, SHARED_SETTINGS} from "../hooks/install.js";
import {worktreeSettings} from "../hooks/worktree-settings.js";

/** The `claude` arguments of a session in a worktree, new or resumed: its hooks, sandbox, the shared card folders and what it must know of them. */

const note = (worktree: Worktree, cards: string[]): string => [
  `You work in a git worktree of the project at ${ROOT}: this folder, ${worktree.branch === null ? "on no branch now (detached HEAD or a rebase)" : `on the branch ${worktree.branch}`}. Change code only here.`,
  `The project's cards are shared by every worktree and live in the main folder: read and write them at ${cards.map((dir) => path.join(ROOT, dir)).join(", ")}, never the stale copies in this worktree.`,
  "The rest of the main folder is read-only for you. A human merges this branch: do not merge it yourself.",
].join("\n");

export const worktreeArgs = async (worktree: Worktree): Promise<string[]> => {
  const [index, git, project] = await Promise.all([
    loadCardIndex(), repo.read(readRun(["rev-parse", "--absolute-git-dir"])), settingsIn(SHARED_SETTINGS),
  ]);
  // A class at the project's top would open the whole main folder to the session.
  const cards = index.classes.map((cls) => cls.path).filter((dir) => dir !== ".");
  const settings = worktreeSettings({main: ROOT, worktree: worktree.path, cards, gitDir: git.stdout.trim(), base: worktree.base, project});
  return [
    ...(cards.length === 0 ? [] : ["--add-dir", ...cards.map((dir) => path.join(ROOT, dir))]),
    "--settings", JSON.stringify(settings),
    "--append-system-prompt", note(worktree, cards),
  ];
};
