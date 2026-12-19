import {randomUUID} from "node:crypto";
import {copyFile, cp, mkdir, readdir, rename} from "node:fs/promises";
import path from "node:path";
import {claudeConfigDirs, transcriptsDir} from "../claude/config.js";
import {statOrNull} from "../fs-utils.js";
import {sessionFolders, type SessionFolder} from "../work/worktrees.js";
import {subagentCopyIds} from "./subagent-copy.js";

/**
 * Where a session's transcript is. Every Claude account (config dir) keeps its own transcripts, in
 * one folder per working folder, so a session is looked for in each account, under the project and
 * each of its worktrees. A transcript copied to another account to resume it there is in both; the
 * one written last is the live one.
 */

export type FoundTranscript = {configDir: string; folder: SessionFolder; path: string; mtimeMs: number};

/** `cwd`: the folder the session runs in. */
export const transcriptPathIn = (configDir: string, cwd: string, sessionId: string): string =>
  path.join(transcriptsDir(configDir, cwd), `${sessionId}.jsonl`);

type Place = {configDir: string; folder: SessionFolder};

const places = async (): Promise<Place[]> => {
  const folders = await sessionFolders();
  return claudeConfigDirs().flatMap((configDir) => folders.map((folder) => ({configDir, folder})));
};

const transcriptAt = async ({configDir, folder}: Place, sessionId: string): Promise<FoundTranscript | null> => {
  const file = transcriptPathIn(configDir, folder.path, sessionId);
  const info = await statOrNull(file);
  return info === null ? null : {configDir, folder, path: file, mtimeMs: info.mtimeMs};
};

/** One per session: the copy written last. */
const newestOf = (found: (FoundTranscript | null)[]): FoundTranscript[] => [...found
  .filter((item): item is FoundTranscript => item !== null).sort((a, b) => a.mtimeMs - b.mtimeMs)
  .reduce((byId, item) => byId.set(path.basename(item.path), item), new Map<string, FoundTranscript>()).values()];

export const findTranscript = async (sessionId: string): Promise<FoundTranscript | null> =>
  newestOf(await Promise.all((await places()).map((place) => transcriptAt(place, sessionId))))[0] ?? null;

/**
 * Every transcript of this project, one per session, across all accounts and worktrees. A subagent
 * copied for a context probe (subagent-copy.ts) is not a session and is left out.
 */
export const allTranscripts = async (): Promise<FoundTranscript[]> => {
  const copies = await subagentCopyIds();
  const found = await Promise.all((await places()).map(async (place) => {
    const dir = transcriptsDir(place.configDir, place.folder.path);
    // An account that never ran in this folder has no transcript folder for it.
    const names = await statOrNull(dir) === null ? [] : await readdir(dir);
    return Promise.all(names.filter((name) => name.endsWith(".jsonl")).map((name) => name.replace(/\.jsonl$/, ""))
      .filter((id) => !copies.has(id)).map((id) => transcriptAt(place, id)));
  }));
  return newestOf(found.flat());
};

/**
 * Copies a closed session to another account so `claude --resume` finds it there: its transcript
 * and the folder beside it (subagent transcripts, large tool results it points to). The source
 * copy stays. A stale copy already in the target (from an earlier move) is kept aside as
 * <id>.jsonl.replaced-<time>, never overwritten; the new one is renamed into place whole.
 */
export const copyTranscript = async (sessionId: string, from: string, toConfigDir: string, cwd: string): Promise<void> => {
  const target = transcriptPathIn(toConfigDir, cwd, sessionId);
  await mkdir(path.dirname(target), {recursive: true});
  if (await statOrNull(target) !== null) {
    await rename(target, `${target}.replaced-${Date.now()}`);
  }
  const folder = from.replace(/\.jsonl$/, "");
  if (await statOrNull(folder) !== null) {
    await cp(folder, target.replace(/\.jsonl$/, ""), {recursive: true, force: true});
  }
  const temp = path.join(path.dirname(target), `.${sessionId}.${randomUUID()}.tmp`);
  await copyFile(from, temp);
  await rename(temp, target);
};
