/**
 * File browsing and editing contract of the panel: the project's files, a file as the editor opens
 * it, saves guarded by the version the editor started from, and the backups every save keeps.
 * Paths are relative to the project root, with forward slashes.
 */

export type FileKind = "text" | "image" | "video" | "audio" | "binary";

const BY_EXTENSION: Record<string, FileKind> = {
  ".png": "image", ".jpg": "image", ".jpeg": "image", ".gif": "image", ".webp": "image",
  ".mp4": "video", ".mov": "video", ".webm": "video", ".m4v": "video",
  ".mp3": "audio", ".wav": "audio", ".m4a": "audio", ".ogg": "audio", ".flac": "audio", ".aac": "audio",
  ".ttf": "binary", ".otf": "binary", ".woff": "binary", ".woff2": "binary", ".pdf": "binary", ".zip": "binary",
  ".pyc": "binary", ".bin": "binary", ".npy": "binary", ".pt": "binary",
};

// As path.extname: the last "." of the last segment, not a leading one (".env" has none).
const extensionOf = (name: string): string => {
  const base = name.slice(name.lastIndexOf("/") + 1);
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(dot).toLowerCase() : "";
};

/**
 * By extension; anything not known to be media or binary is assumed text until its bytes say
 * otherwise. SVG counts as text: it is source here (icons, diagrams), edited rather than viewed.
 */
export const kindByName = (name: string): FileKind => BY_EXTENSION[extensionOf(name)] ?? "text";

export const isMedia = (kind: FileKind): boolean => kind === "image" || kind === "video" || kind === "audio";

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

// `text` is what was written: the server moves base64 images of a markdown file to files; `version` is its version.
export type SaveFileResult = {text: string; version: string; modifiedAt: string; backupId: string};

/** Why a save was refused (HTTP 409): the file changed on disk after the editor loaded it. */
export type SaveConflict = {reason: "changed_on_disk"; currentVersion: string};

export type BackupEntry = {id: string; savedAt: string; bytes: number};

/** Deleting keeps a backup first; `undelete` puts it back where it was, refused if a file is there again. */
export type DeleteFileRequest = {path: string; baseVersion: string};
export type DeleteFileResult = {backupId: string};
export type UndeleteFileRequest = {path: string; backupId: string};

/** A new text file; its folder must exist and nothing may be there yet. */
export type CreateFileRequest = {path: string; text: string};

/** A content search over the project's files (docs/spec.md §7 "İçerik araması"). */
export type ContentQuery = {text: string; caseSensitive: boolean; wholeWord: boolean; regex: boolean};

/** A content search starts at this many characters. */
export const CONTENT_SEARCH_MIN = 2;

/**
 * A line's first match: `line` and `column` 1-based in UTF-16 units, as the editor counts. `before`,
 * `hit` and `after` are the line around it without its indentation, cut short on long (minified) lines;
 * a cut lead starts with "…".
 */
export type ContentMatch = {line: number; column: number; length: number; before: string; hit: string; after: string};

export type ContentFile = {path: string; matches: ContentMatch[]};

/** `truncated`: the match limit was reached, more files may match. */
export type ContentSearchResult = {files: ContentFile[]; truncated: boolean};
