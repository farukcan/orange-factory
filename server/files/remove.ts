import {lstat, unlink, writeFile} from "node:fs/promises";
import type {DeleteFileRequest, DeleteFileResult, SaveConflict, UndeleteFileRequest} from "../../shared/files.js";
import {fail} from "../http.js";
import {backupFile, readBackup} from "./history.js";
import {resolveAllowed, resolveNew, type AllowedPath} from "./paths.js";
import {readFileView} from "./view.js";

/** Deleting a text file from the panel, from the version the user saw, with a backup to undo it. */

export type DeleteOutcome = {deleted: DeleteFileResult} | {conflict: SaveConflict};

/** Deleting or renaming through a link would act on its target and leave the link dangling: refused. */
export const refuseLink = async (target: AllowedPath): Promise<void> => {
  if ((await lstat(target.abs)).isSymbolicLink()) {
    fail(400, `${target.rel} is a symbolic link; change it outside the panel`);
  }
};

export const deleteFile = async (request: DeleteFileRequest): Promise<DeleteOutcome> => {
  const target = await resolveAllowed(request.path);
  await refuseLink(target);
  const current = await readFileView(target.rel);
  if (current.version === null) {
    return fail(400, `${target.rel} is not an editable text file; delete it outside the panel`);
  }
  if (current.version !== request.baseVersion) {
    return {conflict: {reason: "changed_on_disk", currentVersion: current.version}};
  }
  const backupId = await backupFile(target.real, target.rel);
  await unlink(target.real);
  return {deleted: {backupId}};
};

/** Writes a file that must not exist yet; a file already there is a 409, never overwritten. */
export const writeExclusive = (abs: string, rel: string, text: string): Promise<void> =>
  writeFile(abs, text, {encoding: "utf8", flag: "wx"}).catch((error: NodeJS.ErrnoException) =>
    (error.code === "EEXIST" ? fail(409, `${rel} already exists`) : Promise.reject(error)));

export const undeleteFile = async (request: UndeleteFileRequest): Promise<void> => {
  const target = await resolveNew(request.path);
  await writeExclusive(target.real, target.rel, await readBackup(target.rel, request.backupId));
};
