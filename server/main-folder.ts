import {execFileSync} from "node:child_process";
import path from "node:path";

/**
 * `card new`, `validate` and `work start` run inside a git worktree work on the main folder: cards are shared by
 * every worktree, the copies a branch carries are stale (SPEC-003 "Kartlar"), and the panel is the main folder's. config.ts takes the
 * project from the current folder, so this changes it, and must be imported before anything else.
 */

const SHARED_COMMANDS = ["card", "validate", "work"];

const git = (args: string[]): string => execFileSync("git", args, {encoding: "utf8", stdio: ["ignore", "pipe", "ignore"]});

/** This folder's own git dir, the shared one (either may be relative to here), and where in the checkout it is. */
const gitFolders = (): string[] => {
  try {
    return git(["rev-parse", "--git-dir", "--git-common-dir", "--show-prefix"]).split("\n");
  } catch {
    // No git, or not a repository: the current folder is the project, as everywhere else.
    return ["", "", ""];
  }
};

/** The main folder's counterpart of the current folder; null outside a linked worktree (or without git). */
const mainCounterpart = (): string | null => {
  const [gitDir, commonDir, prefix] = gitFolders();
  if (path.resolve(gitDir) === path.resolve(commonDir)) {
    return null;
  }
  const [first, second] = git(["worktree", "list", "--porcelain"]).split("\n");
  // A bare repository has no main folder: its worktrees each hold their own cards.
  return second === "bare" ? null : path.join(first.slice("worktree ".length), prefix);
};

/** `--help` / `-h` anywhere: the command only prints its usage, so it stays where it is. */
export const ASKS_HELP = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");

const redirect = (): string | null => {
  const main = !ASKS_HELP && SHARED_COMMANDS.includes(process.argv[2] ?? "") ? mainCounterpart() : null;
  if (main === null) {
    return null;
  }
  const from = process.cwd();
  process.chdir(main);
  console.error(`orange-factory: this is a git worktree; using the main folder ${main}`);
  return from;
};

/** The worktree folder the command was typed in, when it was sent to the main folder; else null. */
export const REDIRECTED_FROM = redirect();
