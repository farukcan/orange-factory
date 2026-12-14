import {stat, writeFile} from "node:fs/promises";
import type {CreateFileRequest, RestoreFileRequest, SaveConflict, SaveFileRequest, SaveFileResult} from "../../shared/files.js";
import {fail} from "../http.js";
import {backupFile, readBackup} from "./history.js";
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

export const saveFile = async (request: SaveFileRequest): Promise<SaveOutcome> => {
  const target = await resolveAllowed(request.path);
  const current = await readFileView(target.rel);
  if (current.kind !== "text" || current.version === null) {
    return fail(400, `${target.rel} is not an editable text file (${current.tooLarge ? "too large" : current.kind})`);
  }
  if (current.version !== request.baseVersion) {
    return {conflict: {reason: "changed_on_disk", currentVersion: current.version}};
  }
  // shortcut: check and write are not atomic, two saves racing from one base can both land; add a per-path lock if agents save through this API.
  const backupId = await backupFile(target.real, target.rel);
  await writeFile(target.real, request.text, "utf8");
  const info = await stat(target.real);
  return {saved: {version: versionOf(Buffer.from(request.text, "utf8")), modifiedAt: info.mtime.toISOString(), backupId}};
};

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
