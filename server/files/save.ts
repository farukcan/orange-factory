import {stat, writeFile} from "node:fs/promises";
import type {CreateFileRequest, RestoreFileRequest, SaveConflict, SaveFileRequest, SaveFileResult} from "../../shared/files.js";
import {fail} from "../http.js";
import {backupFile, readBackup} from "./history.js";
import {extractImages} from "./images.js";
import {versionOf} from "./kind.js";
import {resolveAllowed, resolveNew} from "./paths.js";
import {writeExclusive} from "./remove.js";
import {readFileView} from "./view.js";

/**
 * Saves from the panel's editor. A save must start from the version on disk (else another writer
 * changed the file meanwhile) and always backs the old content up first. No validation runs: the
 * user saves what they wrote.
 */

export type SaveOutcome = {saved: SaveFileResult} | {conflict: SaveConflict};

/** The conflict a save from `baseVersion` meets right now, or null; fails if the file is no editable text. */
const conflictOf = async (rel: string, baseVersion: string): Promise<SaveConflict | null> => {
  const current = await readFileView(rel);
  if (current.kind !== "text" || current.version === null) {
    return fail(400, `${rel} is not an editable text file (${current.tooLarge ? "too large" : current.kind})`);
  }
  return current.version === baseVersion ? null : {reason: "changed_on_disk", currentVersion: current.version};
};

// The last save queued on each file, by real path.
const queued = new Map<string, Promise<unknown>>();

/** Runs `task` once every earlier one for `key` has settled, failed or not. */
const inTurn = <T>(key: string, task: () => Promise<T>): Promise<T> => {
  const run = (queued.get(key) ?? Promise.resolve()).then(task, task);
  queued.set(key, run);
  return run;
};

/**
 * `prepare` turns the sent text into the one to write, once the version is checked and before the file is touched.
 * It can take seconds (large images), so the version is checked again right before the write.
 */
const guardedSave = async (request: SaveFileRequest, prepare: (rel: string, text: string) => Promise<string>): Promise<SaveOutcome> => {
  const target = await resolveAllowed(request.path);
  const early = await conflictOf(target.rel, request.baseVersion);
  if (early !== null) {
    return {conflict: early};
  }
  const text = await prepare(target.rel, request.text);
  // In turn per file: of two saves from one version the second meets a conflict.
  return inTurn(target.real, async (): Promise<SaveOutcome> => {
    const late = await conflictOf(target.rel, request.baseVersion);
    if (late !== null) {
      return {conflict: late};
    }
    // shortcut: the queue holds only panel saves, an outside process writing during the backup is overwritten; an OS file lock if that happens.
    const backupId = await backupFile(target.real, target.rel);
    await writeFile(target.real, text, "utf8");
    const info = await stat(target.real);
    return {saved: {text, version: versionOf(Buffer.from(text, "utf8")), modifiedAt: info.mtime.toISOString(), backupId}};
  });
};

/** Writes the text as it is. */
export const saveFile = (request: SaveFileRequest): Promise<SaveOutcome> => guardedSave(request, async (_rel, text) => text);

/** The editor's save: a markdown file's base64 images go to files (MD-035). */
export const saveEdited = (request: SaveFileRequest): Promise<SaveOutcome> => guardedSave(request, extractImages);

/** Puts a backup back through the same guarded save, so the content it replaces is backed up too. */
export const restoreFile = async (request: RestoreFileRequest): Promise<SaveOutcome> => {
  const target = await resolveAllowed(request.path);
  const text = await readBackup(target.rel, request.backupId);
  return saveFile({path: target.rel, text, baseVersion: request.baseVersion});
};

/** Writes a new file, never over one that is there (409). Its folder must exist. */
export const createFile = async (request: CreateFileRequest): Promise<{path: string}> => {
  const target = await resolveNew(request.path);
  await writeExclusive(target.real, target.rel, request.text);
  return {path: target.rel};
};
