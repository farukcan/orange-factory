/** HTTP contract of the panel's Git page (`/api/git/*`), shared by server and web. */

/** A porcelain v2 status letter, or "?" for an untracked file. */
export type GitLetter = "M" | "T" | "A" | "D" | "R" | "C" | "U" | "?";

export const GIT_LETTERS: readonly GitLetter[] = ["M", "T", "A", "D", "R", "C", "U", "?"];

export type GitChange = {
  path: string;
  /** The old path of a rename or copy, else null. */
  origPath: string | null;
  /** Change recorded in the index (what the next commit takes), else null. */
  staged: GitLetter | null;
  /** Change in the working tree not yet staged ("?" when untracked), else null. */
  unstaged: GitLetter | null;
  conflicted: boolean;
};

export type GitBranchState = {
  /** null when HEAD is detached. */
  name: string | null;
  oid: string | null;
  upstream: string | null;
  /** null with an upstream configured whose remote branch is gone (deleted, pruned). */
  ahead: number | null;
  behind: number | null;
};

export type GitStatus = {branch: GitBranchState; changes: GitChange[]; truncated: boolean};

/** Where HEAD is, for the sidebar: the branch (null when detached) and the commit's full sha. */
export type GitHead = {branch: string | null; oid: string};

export type DiffSide = "staged" | "unstaged" | "untracked";

/** Whether `change` has a diff on `side` (an untracked file has only "untracked"). */
export const hasSide = (change: GitChange, side: DiffSide): boolean => {
  switch (side) {
    case "staged":
      return change.staged !== null;
    case "untracked":
      return change.unstaged === "?";
    case "unstaged":
      return change.unstaged !== null && change.unstaged !== "?";
  }
};

export type GitDiff = {text: string; truncated: boolean; binary: boolean};

export type GitCommit = {
  sha: string;
  shortSha: string;
  author: string;
  date: string;
  subject: string;
  /** false while the commit is on no remote-tracking branch (not pushed anywhere). */
  pushed: boolean;
};

export type GitLog = {commits: GitCommit[]; hasMore: boolean};

export type GitCommitFile = {path: string; additions: number | null; deletions: number | null};

export type GitCommitDetail = {commit: GitCommit; body: string; files: GitCommitFile[]; diff: GitDiff};

export type GitBranch = {name: string; upstream: string | null; current: boolean};

export type GitBranches = {local: GitBranch[]; remote: string[]};

export type PathsRequest = {paths: string[]};
export type CommitRequest = {message: string};
export type DiscardRequest = {path: string};
export type BranchRequest = {name: string};

/** What a write did, in git's own words (its output), for the page's notice line. */
export type GitActionResult = {output: string};

/** The write endpoints (POST /api/git/<endpoint>) and the body each takes. */
export type GitWrite =
  | {endpoint: "stage" | "unstage"; body: PathsRequest}
  | {endpoint: "commit"; body: CommitRequest}
  | {endpoint: "discard"; body: DiscardRequest}
  | {endpoint: "switch" | "branch"; body: BranchRequest}
  | {endpoint: "stage-all" | "unstage-all" | "fetch" | "pull" | "push"; body: Record<string, never>};
