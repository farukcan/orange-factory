import {stat} from "node:fs/promises";
import path from "node:path";
import type {SearchHit, SessionSearchResult} from "../../shared/sessions.js";
import {foldText, matchesAll, queryWords} from "../../shared/search.js";
import {toEvents} from "../transcripts/feed.js";
import {readLinesUpTo} from "../transcripts/read.js";
import {subagentFiles} from "./subagents.js";
import {allTranscripts, type FoundTranscript} from "./transcript.js";

/**
 * Search over this project's sessions (docs/spec.md §4 "Arama"): what people typed and Claude's text
 * replies, in sessions and their subagents. No index: each transcript's messages stay in memory and
 * are read on from where the last search stopped, as titles are (title.ts).
 */

type Message = {id: string; at: string; kind: "user" | "assistant"; text: string; folded: string};
type FileState = {offset: number; size: number; messages: Message[]};

const CHUNK_BYTES = 8 * 1024 * 1024;
// shortcut: past 64 chunks (512 MB) in one search the rest waits for the next one; fine for transcripts.
const MAX_CHUNKS = 64;
const HITS_SHOWN = 3;
const SNIPPET_BEFORE = 60;
const SNIPPET_CHARS = 180;
// Sessions searched at once (each with all its subagents): limits the files a first search reads in parallel.
const BATCH = 8;
const states = new Map<string, FileState>();
// Searches that overlap (typing) share one read of a file.
const reads = new Map<string, Promise<Message[]>>();

const messagesIn = (lines: {text: string; offset: number}[], file: string): Message[] => {
  const {events, errors} = toEvents("", lines);
  if (errors.length > 0) {
    console.error("session search skipped unreadable transcript lines", {file, errors});
  }
  return events.flatMap((event): Message[] => ((event.kind === "user" || event.kind === "assistant") && event.text !== ""
    ? [{id: event.id, at: event.at, kind: event.kind, text: event.text, folded: foldText(event.text)}] : []));
};

const readOn = async (file: string): Promise<Message[]> => {
  const {size} = await stat(file);
  const known = states.get(file);
  // A file that shrank was replaced (a move between accounts): read it again.
  let state: FileState = known !== undefined && known.size <= size ? {...known, size} : {offset: 0, size, messages: []};
  for (let count = 0; count < MAX_CHUNKS && state.offset < size; count += 1) {
    const chunk = await readLinesUpTo(file, state.offset, CHUNK_BYTES);
    if (chunk.nextOffset === state.offset) {
      break;
    }
    state = {...state, offset: chunk.nextOffset, messages: state.messages.concat(messagesIn(chunk.lines, file))};
  }
  states.set(file, state);
  return state.messages;
};

const messagesOf = (file: string): Promise<Message[]> => {
  const read = reads.get(file) ?? readOn(file).finally(() => reads.delete(file));
  reads.set(file, read);
  return read;
};

const snippetOf = (message: Message, words: string[]): string => {
  const first = Math.min(...words.map((word) => message.folded.indexOf(word)));
  const start = Math.max(0, first - SNIPPET_BEFORE);
  const end = start + SNIPPET_CHARS;
  return `${start > 0 ? "…" : ""}${message.text.slice(start, end).replace(/\s+/g, " ")}${end < message.text.length ? "…" : ""}`;
};

/** One transcript's matches: how many, and the first few. */
export const searchTranscript = async (file: string, agentId: string | null, words: string[]): Promise<{total: number; hits: SearchHit[]}> => {
  const found = (await messagesOf(file)).filter((message) => matchesAll(message.folded, words));
  return {
    total: found.length,
    hits: found.slice(0, HITS_SHOWN).map((message) =>
      ({agentId, eventId: message.id, at: message.at, kind: message.kind, snippet: snippetOf(message, words)})),
  };
};

const searchSession = async (found: FoundTranscript, words: string[]): Promise<SessionSearchResult> => {
  const subagents = await subagentFiles(found.path);
  const parts = await Promise.all([searchTranscript(found.path, null, words),
    ...subagents.map((subagent) => searchTranscript(subagent.file, subagent.agentId, words))]);
  return {
    sessionId: path.basename(found.path, ".jsonl"),
    total: parts.reduce((sum, part) => sum + part.total, 0),
    // Each part's first hits are its earliest, so the earliest overall are among them.
    hits: parts.flatMap((part) => part.hits).sort((a, b) => a.at.localeCompare(b.at)).slice(0, HITS_SHOWN),
  };
};

/** The sessions with messages that match `query`; the caller checks it is long enough. */
export const searchSessions = async (query: string): Promise<SessionSearchResult[]> => {
  const words = queryWords(query);
  const found = await allTranscripts();
  const results: SessionSearchResult[] = [];
  for (let start = 0; start < found.length; start += BATCH) {
    results.push(...await Promise.all(found.slice(start, start + BATCH).map((item) => searchSession(item, words))));
  }
  return results.filter((result) => result.total > 0);
};
