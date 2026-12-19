import {hasSide, type DiffSide, type GitDiff} from "../../shared/git.js";
import {isHiddenPath} from "../files/paths.js";
import {fail} from "../http.js";
import {repo, type GitRun} from "./repo.js";
import {changeAt, readStatus} from "./status.js";

/**
 * The diff of one changed file. Only a path git currently reports as changed is accepted, so the
 * endpoint cannot be used to read arbitrary files (`diff --no-index` would read any path). A path
 * the panel hides (.env*, …: docs/spec.md §7) is listed but its content is not shown.
 */

export const DIFF_LIMIT = 512 * 1024;

const BINARY = /^Binary files .* differ$/m;

export const diffOf = (stdout: string, truncated: boolean): GitDiff =>
  ({text: stdout, truncated, binary: BINARY.test(stdout)});

/** A diff for the page: literal paths, cut at DIFF_LIMIT. */
export const diffRun = (args: string[], okCodes: number[]): GitRun =>
  ({args: ["--literal-pathspecs", ...args], okCodes, limit: DIFF_LIMIT, timeoutMs: 15_000, stdin: null, indexFile: null});

const argsFor = (side: DiffSide, path: string, origPath: string | null): {args: string[]; okCodes: number[]} => {
  const paths = origPath === null ? [path] : [origPath, path];
  switch (side) {
    case "staged":
      return {args: ["diff", "--cached", "--no-color", "--no-ext-diff", "-M", "--", ...paths], okCodes: [0]};
    case "unstaged":
      return {args: ["diff", "--no-color", "--no-ext-diff", "--", path], okCodes: [0]};
    case "untracked":
      // Exits 1 when the files differ, which an untracked file always does against /dev/null.
      return {args: ["diff", "--no-index", "--no-color", "--no-ext-diff", "--", "/dev/null", path], okCodes: [0, 1]};
  }
};

export const fileDiff = async (path: string, side: DiffSide): Promise<GitDiff> => {
  if (isHiddenPath(path)) {
    fail(403, `${path} is hidden by the panel (secrets, dependencies); look at its diff in the terminal`);
  }
  const change = changeAt(await readStatus(), path);
  if (change === null || !hasSide(change, side)) {
    return fail(404, `git reports no ${side} change at ${path}`);
  }
  if (change.origPath !== null && isHiddenPath(change.origPath)) {
    fail(403, `${path} was renamed from the hidden ${change.origPath}; look at its diff in the terminal`);
  }
  const {args, okCodes} = argsFor(side, change.path, side === "staged" ? change.origPath : null);
  const {stdout, truncated} = await repo.read(diffRun(args, okCodes));
  return diffOf(stdout, truncated);
};
