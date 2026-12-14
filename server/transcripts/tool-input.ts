import path from "node:path";
import type {JsonValue} from "../../shared/sessions.js";
import {ROOT} from "../config.js";

/** A tool call's arguments as the timeline shows them: long strings cut, project paths relative. */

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

const relative = (key: string, value: JsonValue): JsonValue =>
  (PATH_KEYS.has(key) && typeof value === "string" && value.startsWith(`${ROOT}${path.sep}`) ? path.relative(ROOT, value) : value);

export const toolInput = (raw: unknown): {[key: string]: JsonValue} => {
  const value = shown(raw ?? {}, 0);
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return {value};
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, relative(key, item)]));
};
