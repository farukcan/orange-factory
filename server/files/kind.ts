import {createHash} from "node:crypto";
import path from "node:path";
import type {FileKind} from "../../shared/files.js";

/** What a file is, from its name (cheap, for trees) and from its bytes (exact, for the editor). */

// Text above this opens read-only as "too large": the editor is for code and notes, not logs.
export const MAX_TEXT_BYTES = 2 * 1024 * 1024;

const BY_EXTENSION: Record<string, FileKind> = {
  ".png": "image", ".jpg": "image", ".jpeg": "image", ".gif": "image", ".webp": "image",
  ".mp4": "video", ".mov": "video", ".webm": "video", ".m4v": "video",
  ".mp3": "audio", ".wav": "audio", ".m4a": "audio", ".ogg": "audio", ".flac": "audio", ".aac": "audio",
  ".ttf": "binary", ".otf": "binary", ".woff": "binary", ".woff2": "binary", ".pdf": "binary", ".zip": "binary",
  ".pyc": "binary", ".bin": "binary", ".npy": "binary", ".pt": "binary",
};

/**
 * By extension; anything not known to be media or binary is assumed text until its bytes say
 * otherwise. SVG counts as text: it is source here (icons, diagrams), edited rather than viewed.
 */
export const kindByName = (name: string): FileKind => BY_EXTENSION[path.extname(name).toLowerCase()] ?? "text";

export const isMedia = (kind: FileKind): boolean => kind === "image" || kind === "video" || kind === "audio";

/** A NUL byte in the first 8 KB: not text, whatever the extension claims. */
export const looksBinary = (content: Buffer): boolean => content.subarray(0, 8192).includes(0);

/** The version a save must start from: a hash of the bytes on disk. */
export const versionOf = (content: Buffer): string => createHash("sha256").update(content).digest("hex").slice(0, 16);

/** The URL the panel serves a project file at (guarded by the same path rules as the editor). */
export const fileUrl = (rel: string): string => `/files/${rel.split("/").map(encodeURIComponent).join("/")}`;
