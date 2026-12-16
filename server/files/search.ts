import {readFile} from "node:fs/promises";
import {HTTPException} from "hono/http-exception";
import type {ContentFile, ContentMatch, ContentQuery, ContentSearchResult} from "../../shared/files.js";
import {fail} from "../http.js";
import {looksBinary, MAX_TEXT_BYTES} from "./kind.js";
import {resolveAllowed} from "./paths.js";
import {listTree} from "./tree.js";

/**
 * Content search (docs/spec.md §7 "İçerik araması") over the files the tree lists, each read through the same
 * access check as opening it: hidden and secret files are never searched, nor files past the tree's ENTRY_LIMIT
 * (the panel shows the tree's `truncated`). One hit per line (its first match), at most MATCH_LIMIT lines in all.
 * shortcut: the pattern runs on the server's thread, so a catastrophic regex stalls the panel until it
 * ends; run the search in a worker with a time limit if that ever bites.
 */

const MATCH_LIMIT = 500;
const BEFORE = 24;
const SHOWN = 160;

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The query as one regular expression; an invalid regex is a 400. */
export const contentPattern = (query: ContentQuery): RegExp => {
  const source = query.regex ? query.text : escapeRegExp(query.text);
  // A word is letters, digits and _ of any script: \b only knows ASCII ones.
  const bounded = query.wholeWord ? `(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_])` : source;
  const flags = query.caseSensitive ? "gu" : "giu";
  try {
    new RegExp(source, flags); // "a)|(b" is invalid alone but valid inside the whole-word wrapper: refuse it first
    return new RegExp(bounded, flags);
  } catch (error) {
    return fail(400, `not a valid regular expression: ${error instanceof Error ? error.message : String(error)}`);
  }
};

// An empty match ("^", "a*" before "aaa") selects nothing; matchAll steps past it, so the loop ends at the line's end.
const firstHit = (line: string, pattern: RegExp): RegExpExecArray | null => {
  for (const found of line.matchAll(pattern)) {
    if (found[0] !== "") {
      return found;
    }
  }
  return null;
};

/** The first match on each line of `text`, at most `limit` lines; lines break as the editor breaks them. */
export const lineMatches = (text: string, pattern: RegExp, limit: number): ContentMatch[] => {
  const matches: ContentMatch[] = [];
  // Monaco drops a leading BOM: columns on line 1 count without it.
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);
  for (let index = 0; index < lines.length && matches.length < limit; index += 1) {
    const line = lines[index];
    const found = firstHit(line, pattern);
    if (found !== null) {
      const hit = found[0].slice(0, SHOWN);
      const end = found.index + found[0].length;
      // The lead skips the indentation and starts with "…" where it is cut short.
      const indent = line.length - line.trimStart().length;
      const from = Math.min(found.index, Math.max(indent, found.index - BEFORE));
      const before = `${from > indent ? "…" : ""}${line.slice(from, found.index)}`;
      matches.push({line: index + 1, column: found.index + 1, length: found[0].length, before, hit, after: line.slice(end, end + SHOWN - hit.length)});
    }
  }
  return matches;
};

// A file deleted between the listing and the read is skipped; any other failure ends the search.
const readListed = async (rel: string): Promise<Buffer | null> => {
  try {
    return await readFile((await resolveAllowed(rel)).abs);
  } catch (error) {
    if ((error instanceof HTTPException && error.status === 404) || (error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }
};

export const searchContent = async (query: ContentQuery): Promise<ContentSearchResult> => {
  const pattern = contentPattern(query);
  const files: ContentFile[] = [];
  let found = 0;
  for (const entry of (await listTree()).entries) {
    const content = entry.kind === "text" && entry.bytes <= MAX_TEXT_BYTES ? await readListed(entry.path) : null;
    if (content !== null && !looksBinary(content)) {
      // One more than the room left: a surplus line means the limit cut the results.
      const matches = lineMatches(content.toString("utf8"), pattern, MATCH_LIMIT - found + 1);
      const kept = matches.slice(0, MATCH_LIMIT - found);
      if (kept.length > 0) {
        files.push({path: entry.path, matches: kept});
        found += kept.length;
      }
      if (matches.length > kept.length) {
        return {files, truncated: true};
      }
    }
  }
  return {files, truncated: false};
};
