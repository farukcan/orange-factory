import {appendFile, stat, utimes} from "node:fs/promises";
import {readLinesUpTo} from "./read.js";
import {userText} from "./user-text.js";

/**
 * A session's name for the list: its last custom title (`/rename`, or the panel's rename), else
 * Claude Code's own title, else the start of the first prompt. Transcripts only grow, so each read
 * goes on from where the last one stopped; a file that shrank (replaced by a move) is read again.
 */

type TitleState = {offset: number; size: number; custom: string | null; ai: string | null; prompt: string | null};

const PROMPT_CHARS = 120;
// A first read of a 100 MB transcript goes in chunks so it never sits in memory whole.
const CHUNK_BYTES = 8 * 1024 * 1024;
// shortcut: past 64 chunks (512 MB) in one call the rest waits for the next poll; fine for transcripts.
const MAX_CHUNKS = 64;
const CUSTOM = '{"type":"custom-title"';
const AI = '{"type":"ai-title"';

const states = new Map<string, TitleState>();

const firstPrompt = (line: string): string | null => {
  const parsed = JSON.parse(line) as {type?: string; isMeta?: boolean; message?: {content?: unknown}};
  const content = parsed.message?.content;
  const raw = typeof content === "string" ? content
    : Array.isArray(content) ? (content as {type?: string; text?: string}[]).find((block) => block.type === "text")?.text ?? null : null;
  const text = parsed.type !== "user" || parsed.isMeta === true || raw === null ? null : userText(raw);
  return text === null ? null : text.replace(/\s+/g, " ").slice(0, PROMPT_CHARS);
};

const step = (state: TitleState, line: string): TitleState => {
  if (line.startsWith(CUSTOM)) {
    return {...state, custom: (JSON.parse(line) as {customTitle: string}).customTitle};
  }
  if (line.startsWith(AI)) {
    return {...state, ai: (JSON.parse(line) as {aiTitle: string}).aiTitle};
  }
  return state.prompt === null && line.includes('"type":"user"') ? {...state, prompt: firstPrompt(line)} : state;
};

export const sessionTitle = async (file: string): Promise<string | null> => {
  const {size} = await stat(file);
  const known = states.get(file);
  let state = known !== undefined && known.size <= size ? {...known, size} : {offset: 0, size, custom: null, ai: null, prompt: null};
  for (let count = 0; count < MAX_CHUNKS && state.offset < size; count += 1) {
    const chunk = await readLinesUpTo(file, state.offset, CHUNK_BYTES);
    if (chunk.nextOffset === state.offset) {
      break;
    }
    state = chunk.lines.reduce((current, line) => step(current, line.text), {...state, offset: chunk.nextOffset});
  }
  states.set(file, state);
  return state.custom ?? state.ai ?? state.prompt;
};

/** Names a session the way `/rename` does: a custom-title line appended to its transcript. */
export const renameSession = async (file: string, sessionId: string, title: string): Promise<void> => {
  const before = await stat(file);
  await appendFile(file, `${JSON.stringify({type: "custom-title", customTitle: title, sessionId})}\n`);
  // A rename is not activity: the old mtime keeps a closed session from reading as terminal-active.
  // shortcut: a live session writing in the same instant loses that write's mtime until its next one; fine at one write per turn.
  await utimes(file, before.atimeMs / 1000, before.mtimeMs / 1000);
};
