import {GIT_LETTERS, type GitBranchState, type GitChange, type GitLetter, type GitStatus} from "../../shared/git.js";
import {repo} from "./repo.js";
import {readRun} from "./runs.js";

/**
 * `git status --porcelain=v2 --branch -z`, parsed. Untracked files are listed one by one
 * (`--untracked-files=all`) so each can be staged or discarded alone. Records are NUL-separated;
 * a rename (type 2) carries its old path in the record after it.
 */

const MAX_CHANGES = 3000;

const letter = (code: string): GitLetter | null => {
  if (code === ".") {
    return null;
  }
  const known = GIT_LETTERS.find((candidate) => candidate === code);
  if (known === undefined) {
    throw new Error(`git status reported an unknown change letter "${code}"`);
  }
  return known;
};

const branchOf = (headers: string[]): GitBranchState => {
  const value = (key: string): string | null => {
    const line = headers.find((header) => header.startsWith(`# ${key} `));
    return line === undefined ? null : line.slice(key.length + 3);
  };
  const head = value("branch.head");
  const oid = value("branch.oid");
  const upstream = value("branch.upstream");
  // No "branch.ab" with an upstream set: the upstream's remote branch no longer exists.
  const ab = /^\+(\d+) -(\d+)$/.exec(value("branch.ab") ?? "");
  return {
    name: head === null || head === "(detached)" ? null : head,
    oid: oid === null || oid === "(initial)" ? null : oid,
    upstream,
    ahead: ab === null ? (upstream === null ? 0 : null) : Number(ab[1]),
    behind: ab === null ? (upstream === null ? 0 : null) : Number(ab[2]),
  };
};

// "1 XY sub mH mI mW hH hI path": the path follows 8 space-separated fields (it may hold spaces).
const fieldsThenPath = (record: string, count: number): {fields: string[]; path: string} => {
  const parts = record.split(" ");
  return {fields: parts.slice(0, count), path: parts.slice(count).join(" ")};
};

const changeOf = (record: string, next: string | undefined): {change: GitChange; consumed: number} | null => {
  const kind = record[0];
  if (kind === "?") {
    return {change: {path: record.slice(2), origPath: null, staged: null, unstaged: "?", conflicted: false}, consumed: 1};
  }
  if (kind === "1" || kind === "2" || kind === "u") {
    const {fields, path} = fieldsThenPath(record, kind === "1" ? 8 : kind === "2" ? 9 : 10);
    const xy = fields[1];
    // A conflict's XY names the two merge sides (AA, UU, DU…), not index and worktree: it is one
    // unresolved change, listed as "U" with the working-tree changes.
    const change: GitChange = kind === "u"
      ? {path, origPath: null, staged: null, unstaged: "U", conflicted: true}
      : {path, origPath: kind === "2" ? next ?? null : null, staged: letter(xy[0]), unstaged: letter(xy[1]), conflicted: false};
    return {change, consumed: kind === "2" ? 2 : 1};
  }
  return null;
};

export const parseStatus = (stdout: string): GitStatus => {
  const records = stdout.split("\0").filter((record) => record !== "");
  const headers = records.filter((record) => record.startsWith("# "));
  const changes: GitChange[] = [];
  for (let index = 0; index < records.length && changes.length < MAX_CHANGES;) {
    const parsed = records[index].startsWith("# ") ? null : changeOf(records[index], records[index + 1]);
    if (parsed !== null) {
      changes.push(parsed.change);
    }
    index += parsed?.consumed ?? 1;
  }
  return {branch: branchOf(headers), changes, truncated: changes.length >= MAX_CHANGES};
};

export const readStatus = async (): Promise<GitStatus> =>
  parseStatus((await repo.read(readRun(["status", "--porcelain=v2", "--branch", "-z", "--untracked-files=all", "--find-renames"]))).stdout);

/** The current change at `path` (a rename's old path counts too), or null when git reports none. */
export const changeAt = (status: GitStatus, path: string): GitChange | null =>
  status.changes.find((change) => change.path === path || change.origPath === path) ?? null;
