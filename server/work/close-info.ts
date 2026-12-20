import type {CloseInfo} from "../../shared/closing.js";
import {repo, repoAt} from "../git/repo.js";
import {readRun} from "../git/runs.js";
import {readStatus} from "../git/status.js";
import {changedFiles, conflictedFiles} from "./changes.js";
import {isClaimed} from "./claim.js";
import {requireState, type WorkState} from "./closing.js";
import {LEFTOVER_SUBJECT} from "./finish.js";
import {branchExists, keptRef} from "./kept.js";
import {repoFolders} from "./worktrees.js";

/** What the merge and discard dialogs show: what would be committed, what would be lost, and what stands in the way. */

const MAX_SUBJECTS = 50;
const IGNORED = "!! ";

/** "XY path" records; a new or ignored folder is one record, its name ends with a slash. */
const inFolder = async (folder: string): Promise<{uncommitted: string[]; ignored: string[]}> => {
  const {stdout} = await repoAt(folder).read(readRun(["status", "--porcelain", "--no-renames", "--untracked-files=normal", "--ignored", "-z"]));
  const records = stdout.split("\0").filter((record) => record !== "");
  const pathsOf = (ignored: boolean): string[] => records.filter((record) => record.startsWith(IGNORED) === ignored).map((record) => record.slice(IGNORED.length));
  return {uncommitted: pathsOf(false), ignored: pathsOf(true)};
};

const subjects = async ({branch, base}: WorkState): Promise<string[]> => {
  const {stdout} = await repo.read(readRun(["log", "--no-merges", "--format=%s", "-n", String(MAX_SUBJECTS), `refs/heads/${base}..refs/heads/${branch}`]));
  return stdout.split("\n").filter((subject) => subject !== "" && subject !== LEFTOVER_SUBJECT);
};

const dirtyInMain = async (): Promise<Set<string>> =>
  new Set((await readStatus()).changes.flatMap(({path, origPath}) => (origPath === null ? [path] : [path, origPath])));

export const closeInfo = async (cardId: string): Promise<CloseInfo> => {
  const state = await requireState(cardId);
  const {folder, base, branch, worktree, secured, tip} = state;
  // Without its base the work can only be discarded.
  const hasBase = await branchExists(base);
  const [[main], commits, discardRef, files, conflicts, mine, dirty] = await Promise.all([
    repoFolders(), hasBase ? subjects(state) : [], keptRef("discard", cardId, tip),
    folder === null ? {uncommitted: [], ignored: []} : inFolder(folder),
    folder === null ? [] : conflictedFiles(folder),
    folder === null || secured || !hasBase ? [] : changedFiles({path: folder, base}),
    dirtyInMain(),
  ]);
  return {
    base, unfinished: isClaimed(cardId) ? null : state.unfinished, secured, mainBranch: main.branch, onOwnBranch: folder === null || worktree?.branch === branch, hasChanges: mine.length > 0, commits, ...files,
    conflicts, inTheWay: [...new Set(mine)].filter((file) => dirty.has(file)), discardRef,
  };
};
