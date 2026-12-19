import path from "node:path";
import type {JsonValue} from "../../shared/sessions.js";
import {ROOT} from "../config.js";
import {WORKTREES_DIR, worktreeDir} from "../work/paths.js";

/** A tool call's arguments as the timeline shows them: long strings cut, paths relative to the project or to the card's worktree. */

const STRING_LIMIT = 6000;
// Tool arguments are shallow; deeper values are shown as one JSON string.
const MAX_DEPTH = 6;
const PATH_KEYS = new Set(["file_path", "notebook_path", "path"]);

const cut = (text: string): string =>
  (text.length > STRING_LIMIT ? `${text.slice(0, STRING_LIMIT)}\n… [+${text.length - STRING_LIMIT} karakter]` : text);

const shown = (value: unknown, depth: number): JsonValue => {
  if (typeof value === "string") {
    return cut(value);
  }
  if (typeof value === "number" || typeof value === "boolean" || value === null) {
    return value;
  }
  if (depth >= MAX_DEPTH || typeof value !== "object") {
    return cut(JSON.stringify(value) ?? String(value));
  }
  if (Array.isArray(value)) {
    return value.map((item) => shown(item, depth + 1));
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shown(item, depth + 1)]));
};

/** The project or the card's worktree that `file` is in; null for a path elsewhere. */
const folderOf = (file: string): string | null => {
  const root = [ROOT, WORKTREES_DIR].find((dir) => file.startsWith(`${dir}${path.sep}`)) ?? null;
  return root === WORKTREES_DIR ? worktreeDir(path.relative(root, file).split(path.sep)[0]) : root;
};

const relative = (key: string, value: JsonValue): JsonValue => {
  const folder = PATH_KEYS.has(key) && typeof value === "string" ? folderOf(value) : null;
  return folder === null ? value : path.relative(folder, value as string);
};

export const toolInput = (raw: unknown): {[key: string]: JsonValue} => {
  const value = shown(raw ?? {}, 0);
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return {value};
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, relative(key, item)]));
};
