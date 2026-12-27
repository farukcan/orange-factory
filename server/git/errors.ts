/** A git run that failed: exit code (null when it never started or was killed) and what git said. */

export class GitCommandError extends Error {
  readonly args: string[];
  readonly exitCode: number | null;
  /** What git said: stderr, or stdout when stderr is empty ("nothing to commit" goes to stdout). */
  readonly detail: string;

  constructor(args: string[], exitCode: number | null, detail: string, reason: string) {
    super(`git ${args.join(" ")} ${reason}${detail.trim() === "" ? "" : `: ${detail.trim()}`}`);
    this.name = "GitCommandError";
    this.args = args;
    this.exitCode = exitCode;
    this.detail = detail;
  }
}

/** A folder without git, or a machine without it: an expected state, not a failure. */
export const withoutGit = (error: unknown): boolean => error instanceof GitCommandError
  && (error.detail.includes("not a git repository") || (error.exitCode === null && error.message.includes("ENOENT")));
