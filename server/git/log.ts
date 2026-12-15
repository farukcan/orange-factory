import type {GitCommit, GitCommitDetail, GitCommitFile, GitLog} from "../../shared/git.js";
import {isHiddenPath} from "../files/paths.js";
import {fail} from "../http.js";
import {GitCommandError} from "./errors.js";
import {DIFF_LIMIT, diffOf} from "./diff.js";
import {repo} from "./repo.js";
import {readRun} from "./runs.js";

/**
 * Commit history of HEAD, newest first, and one commit in full. A commit counts as pushed once
 * some remote-tracking branch contains it (`rev-list HEAD --not --remotes` lists the rest), which
 * also works for a branch that has no upstream yet.
 */

const UNIT = "\x1f";
const RECORD = "\x1e";
const FORMAT = ["%H", "%h", "%an", "%aI", "%s"].join("%x1f");
const SHA = /^[0-9a-f]{7,40}$/;

const unpushed = async (): Promise<Set<string>> =>
  new Set((await repo.read(readRun(["rev-list", "HEAD", "--not", "--remotes"]))).stdout.split("\n").filter((line) => line !== ""));

const commitOf = (fields: string[], local: Set<string>): GitCommit => ({
  sha: fields[0], shortSha: fields[1], author: fields[2], date: fields[3], subject: fields[4], pushed: !local.has(fields[0]),
});

const recordsOf = (stdout: string): string[][] =>
  stdout.split(RECORD).map((record) => record.replace(/^\n/, "")).filter((record) => record !== "").map((record) => record.split(UNIT));

export const readLog = async (skip: number, count: number): Promise<GitLog> => {
  const [log, local] = await Promise.all([
    repo.read(readRun(["log", `--format=${FORMAT}%x1e`, `--skip=${skip}`, `--max-count=${count + 1}`, "HEAD"])),
    unpushed(),
  ]);
  const commits = recordsOf(log.stdout).map((fields) => commitOf(fields, local));
  return {commits: commits.slice(0, count), hasMore: commits.length > count};
};

// "12\t3\tpath" from --numstat; a binary file reports "-\t-".
const fileOf = (line: string): GitCommitFile => {
  const [additions, deletions, ...rest] = line.split("\t");
  return {path: rest.join("\t"), additions: additions === "-" ? null : Number(additions), deletions: deletions === "-" ? null : Number(deletions)};
};

/** The full sha of the commit `sha` names; a blob or tree id, or an unknown one, is a 404. */
const commitSha = async (sha: string): Promise<string> => {
  if (!SHA.test(sha)) {
    return fail(400, `not a commit sha: ${sha}`);
  }
  const resolved = await repo.read(readRun(["rev-parse", "--verify", "--quiet", `${sha}^{commit}`])).catch((error: unknown) =>
    (error instanceof GitCommandError && error.exitCode !== null ? fail(404, `no commit ${sha}`) : Promise.reject(error)));
  return resolved.stdout.trim();
};

/**
 * Pathspecs that leave hidden paths (.env*, …) out of a commit's patch: their names stay listed, never their content.
 * Without renames, so a secret renamed to a visible name (x.key → x.key.old) has its old path excluded too.
 */
const visiblePaths = async (sha: string): Promise<string[]> => {
  const names = (await repo.read(readRun(["show", "--name-only", "-z", "--no-renames", "--format=", sha]))).stdout.split("\0");
  return [":/", ...names.filter((name) => name !== "" && isHiddenPath(name)).map((name) => `:(exclude,literal,top)${name}`)];
};

export const readCommit = async (requested: string): Promise<GitCommitDetail> => {
  const sha = await commitSha(requested);
  const paths = await visiblePaths(sha);
  const [head, patch, local] = await Promise.all([
    repo.read(readRun(["show", "--no-color", "--no-ext-diff", "-M", "--numstat", `--format=${FORMAT}%x1f%b%x1e`, sha])),
    repo.read({...readRun(["show", "--no-color", "--no-ext-diff", "-M", "--format=", sha, "--", ...paths]), limit: DIFF_LIMIT}),
    unpushed(),
  ]);
  const [meta, numstat] = head.stdout.split(RECORD);
  const fields = meta.split(UNIT);
  return {
    commit: commitOf(fields, local),
    body: (fields[5] ?? "").trim(),
    files: numstat.split("\n").filter((line) => line.includes("\t")).map(fileOf),
    diff: diffOf(patch.stdout.replace(/^\n+/, ""), patch.truncated),
  };
};
