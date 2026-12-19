import type {GitDiff, GitLetter} from "../../shared/git.js";
import type {ReviewFile, WorkReview} from "../../shared/review.js";
import {isHiddenPath} from "../files/paths.js";
import {diffOf, diffRun} from "../git/diff.js";
import {repoAt, type GitRun} from "../git/repo.js";
import {readRun} from "../git/runs.js";
import {fail} from "../http.js";
import {requireWorktree} from "./card.js";
import {snapshotTree} from "./snapshot.js";

/**
 * What a card's worktree changed since its branch left the base: the list first, one file's patch on
 * request. Both compare the same two trees, so a session that goes on writing cannot mix two states.
 */

type Entry = Omit<ReviewFile, "oldSize" | "newSize" | "eolOnly" | "hidden"> & {oldBlob: string | null; newBlob: string | null};

// `--raw --numstat -z`: every raw record, then every count record. Sticky, so a path that looks like a record is never taken for one.
const RAW = /:(\d{6}) (\d{6}) ([0-9a-f]+) ([0-9a-f]+) (?:[RC]\d+\0([^\0]+)\0([^\0]+)|([A-Z])\d*\0([^\0]+))\0/gy;
const COUNT = /(\d+|-)\t(\d+|-)\t(?:\0([^\0]+)\0([^\0]+)|([^\0]+))\0/gy;
// `--name-status -z`, renames only.
const RENAME = /R\d+\0([^\0]+)\0([^\0]+)\0/gy;

type Counts = {added: number | null; deleted: number | null};

/** Changed lines by (new) path. Pure. */
export const parseCounts = (stdout: string): Map<string, Counts> => new Map([...stdout.matchAll(COUNT)].map(([, added, deleted, , to, only]) =>
  [to ?? only, {added: added === "-" ? null : Number(added), deleted: deleted === "-" ? null : Number(deleted)}]));

const SUBMODULE = "160000";
const blobOf = (mode: string, sha: string): string | null => (/^0+$/.test(sha) || mode === SUBMODULE ? null : sha);

/** Pure. */
export const parseChanges = (stdout: string): Entry[] => {
  const raw = [...stdout.matchAll(RAW)];
  const counts = parseCounts(stdout.slice(raw.reduce((end, [record]) => end + record.length, 0)));
  return raw.map(([, oldMode, newMode, oldSha, newSha, from, to, letter, only]): Entry => {
    const path = to ?? only;
    return {path, origPath: from ?? null, letter: (letter ?? "R") as GitLetter, ...(counts.get(path) ?? fail(500, `git gave no line counts for ${path}`)),
      oldBlob: blobOf(oldMode, oldSha), newBlob: blobOf(newMode, newSha)};
  });
};

// Every file of a huge change is listed (MD-017), so far more than a usual read; at about 250 bytes a file this is 250 000 files.
const LIST_LIMIT = 64 * 1024 * 1024;
const listRun = (args: string[]): GitRun => ({...readRun(args), limit: LIST_LIMIT, timeoutMs: 60_000});

const sizesOf = async (folder: string, entries: Entry[]): Promise<Map<string, number>> => {
  const blobs = [...new Set(entries.flatMap(({oldBlob, newBlob}) => [oldBlob, newBlob]))].filter((blob) => blob !== null);
  const {stdout} = await repoAt(folder).read({...listRun(["cat-file", "--batch-check=%(objectsize)"]), stdin: blobs.map((blob) => `${blob}\n`).join("")});
  const sizes = stdout.split("\n");
  return new Map(blobs.map((blob, i) => [blob, Number(sizes[i])]));
};

export const workReview = async (cardId: string): Promise<WorkReview> => {
  const {worktree: {path: folder}, base} = await requireWorktree(cardId);
  const git = repoAt(folder);
  const [tree, merge] = await Promise.all([snapshotTree(folder), git.read(readRun(["merge-base", `refs/heads/${base}`, "HEAD"]))]);
  const from = merge.stdout.trim();
  // A change too large for rename detection only warns on stderr and lists the file as deleted and added.
  const [list, withoutEol] = await Promise.all([
    git.read(listRun(["diff", "--raw", "--numstat", "--no-abbrev", "-M", "-z", from, tree])),
    git.read(listRun(["diff", "--numstat", "--ignore-cr-at-eol", "-M", "-z", from, tree])),
  ]);
  if (list.truncated || withoutEol.truncated) {
    return fail(413, `the list of changed files is over ${LIST_LIMIT} bytes; is a build or dependency folder missing from .gitignore in ${folder}?`);
  }
  const entries = parseChanges(list.stdout);
  const [sizes, rest] = [await sizesOf(folder, entries), parseCounts(withoutEol.stdout)];
  // git leaves a file out of the second list, or counts nothing for it, when only its line endings changed.
  const eolOnly = ({path, letter, added, deleted}: Entry): boolean => (letter === "M" || letter === "R") && (added ?? 0) + (deleted ?? 0) > 0
    && (rest.get(path)?.added ?? 0) + (rest.get(path)?.deleted ?? 0) === 0;
  return {base, from, tree, files: entries.map((entry): ReviewFile => {
    const {oldBlob, newBlob, ...file} = entry;
    return {...file, oldSize: oldBlob === null ? null : sizes.get(oldBlob) ?? null, newSize: newBlob === null ? null : sizes.get(newBlob) ?? null,
      eolOnly: eolOnly(entry), hidden: isHiddenPath(file.path) || (file.origPath !== null && isHiddenPath(file.origPath))};
  })};
};

export type PatchQuery = {from: string; tree: string; path: string};

/** One listed file's patch, between the two trees its list was made from. Where a renamed file came from is git's word, not the request's: it may be a hidden one. */
export const workPatch = async (cardId: string, {from, tree, path}: PatchQuery): Promise<GitDiff> => {
  const git = repoAt((await requireWorktree(cardId)).worktree.path);
  const renames = (await git.read(listRun(["diff", "--name-status", "--diff-filter=R", "-M", "-z", from, tree]))).stdout;
  const origPath = [...renames.matchAll(RENAME)].find(([, , to]) => to === path)?.[1];
  const paths = origPath === undefined ? [path] : [origPath, path];
  // Everything the paths bring along: a folder that became a file brings the files it had.
  const named = (await git.read(listRun(["--literal-pathspecs", "diff", "--name-only", "--no-renames", "-z", from, tree, "--", ...paths]))).stdout.split("\0");
  if (!named.includes(path)) {
    return fail(404, `${path} is not a changed file between ${from} and ${tree}`);
  }
  if (named.some(isHiddenPath)) {
    return fail(403, `${path} is, was or replaces a file hidden by the panel (secrets, dependencies); look at its diff in the terminal`);
  }
  const {stdout, truncated} = await git.read(diffRun(["diff", "--no-color", "--no-ext-diff", "-M", from, tree, "--", ...paths], [0]));
  return diffOf(stdout, truncated);
};
