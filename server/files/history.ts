import {constants} from "node:fs";
import {copyFile, mkdir, readdir, readFile, stat} from "node:fs/promises";
import path from "node:path";
import type {BackupEntry} from "../../shared/files.js";
import {CACHE_DIR, ensureCacheDir} from "../config.js";
import {fail} from "../http.js";

/**
 * The copy every panel save keeps of the file it overwrites, under
 * .orange-factory/cache/history/<file path>/<timestamp>: the way back for files git does not track.
 */

const HISTORY_DIR = path.join(CACHE_DIR, "history");

// 2026-12-04T09-15-02-123Z: an ISO time with ":" and "." replaced, safe as a file name.
const BACKUP_ID = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;

const historyDirOf = (rel: string): string => path.join(HISTORY_DIR, ...rel.split("/"));

const savedAtOf = (id: string): string =>
  id.replace(/^(\d{4}-\d{2}-\d{2}T\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, "$1:$2:$3.$4Z");

/** Copies the file as it is now; returns the backup id. Never overwrites an earlier backup. */
export const backupFile = async (abs: string, rel: string): Promise<string> => {
  const id = new Date().toISOString().replace(/[:.]/g, "-");
  await ensureCacheDir();
  await mkdir(historyDirOf(rel), {recursive: true});
  await copyFile(abs, path.join(historyDirOf(rel), id), constants.COPYFILE_EXCL);
  return id;
};

/** Newest first; a file never saved from the panel has none. */
export const listHistory = async (rel: string): Promise<BackupEntry[]> => {
  const names = await readdir(historyDirOf(rel)).catch((error: NodeJS.ErrnoException) =>
    (error.code === "ENOENT" ? [] : Promise.reject(error)));
  const ids = names.filter((name) => BACKUP_ID.test(name)).sort().reverse();
  return Promise.all(ids.map(async (id) =>
    ({id, savedAt: savedAtOf(id), bytes: (await stat(path.join(historyDirOf(rel), id))).size})));
};

export const readBackup = async (rel: string, id: string): Promise<string> => {
  if (!BACKUP_ID.test(id)) {
    fail(400, `not a backup id: ${id}`);
  }
  return readFile(path.join(historyDirOf(rel), id), "utf8").catch((error: NodeJS.ErrnoException) =>
    (error.code === "ENOENT" ? fail(404, `${rel} has no backup ${id}`) : Promise.reject(error)));
};
