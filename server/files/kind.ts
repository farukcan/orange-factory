import {createHash} from "node:crypto";

/** What a file is from its bytes (exact, for the editor); from its name: shared/files.ts kindByName. */

/** Media types of shared/files.ts media that hono's table lacks; served as octet-stream with nosniff, a browser would not play them. */
export const EXTRA_MEDIA_TYPES: Record<string, string> = {
  ".wav": "audio/wav", ".ogg": "audio/ogg", ".flac": "audio/flac", ".m4a": "audio/mp4", ".mov": "video/quicktime", ".m4v": "video/mp4",
};

// Text above this opens read-only as "too large": the editor is for code and notes, not logs.
export const MAX_TEXT_BYTES = 2 * 1024 * 1024;

/** A NUL byte in the first 8 KB: not text, whatever the extension claims. */
export const looksBinary = (content: Buffer): boolean => content.subarray(0, 8192).includes(0);

/** The version a save must start from: a hash of the bytes on disk. */
export const versionOf = (content: Buffer): string => createHash("sha256").update(content).digest("hex").slice(0, 16);

/** The URL the panel serves a project file at (guarded by the same path rules as the editor). */
export const fileUrl = (rel: string): string => `/files/${rel.split("/").map(encodeURIComponent).join("/")}`;
