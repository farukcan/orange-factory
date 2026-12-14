/**
 * File browsing and editing contract of the panel: the project's files, a file as the editor opens
 * it, saves guarded by the version the editor started from, and the backups every save keeps.
 * Paths are relative to the project root, with forward slashes.
 */

export type FileKind = "text" | "image" | "video" | "audio" | "binary";

export type FileEntry = {path: string; kind: FileKind; bytes: number; modifiedAt: string};

/** `truncated`: the listing stopped at the entry limit; the rest of the project is not shown. */
export type FileTree = {entries: FileEntry[]; truncated: boolean};

export type FileView = {
  path: string;
  kind: FileKind;
  bytes: number;
  modifiedAt: string;
  // Where the browser loads the raw file (media preview, "open").
  url: string;
  // Text of a text file within the size limit, else null (`tooLarge` says which).
  text: string | null;
  tooLarge: boolean;
  // Content hash the editor sends back on save; a save from an older version is refused.
  version: string | null;
};

export type SaveFileRequest = {path: string; text: string; baseVersion: string};

export type RestoreFileRequest = {path: string; backupId: string; baseVersion: string};

export type SaveFileResult = {version: string; modifiedAt: string; backupId: string};

/** Why a save was refused (HTTP 409): the file changed on disk after the editor loaded it. */
export type SaveConflict = {reason: "changed_on_disk"; currentVersion: string};

export type BackupEntry = {id: string; savedAt: string; bytes: number};

/** Deleting keeps a backup first; `undelete` puts it back where it was, refused if a file is there again. */
export type DeleteFileRequest = {path: string; baseVersion: string};
export type DeleteFileResult = {backupId: string};
export type UndeleteFileRequest = {path: string; backupId: string};

/** A new text file; its folder must exist and nothing may be there yet. */
export type CreateFileRequest = {path: string; text: string};
