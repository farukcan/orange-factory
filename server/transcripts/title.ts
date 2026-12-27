import {appendFile, stat, utimes} from "node:fs/promises";
import {transcriptFold} from "./fold.js";
import {userText} from "./user-text.js";

/**
 * A session's name and agent for the list. The name: its last custom title (`/rename`, or the
 * panel's rename), else Claude Code's own title, else the start of the first prompt. The agent: the
 * last one it ran as (`--agent`), null when none was set.
 */

type Names = {custom: string | null; ai: string | null; prompt: string | null; agent: string | null};

const PROMPT_CHARS = 120;
const CUSTOM = '{"type":"custom-title"';
const AI = '{"type":"ai-title"';
// shortcut: an undocumented line; if Claude Code stops writing it, agent names go blank and nothing else breaks.
const AGENT = '{"type":"agent-setting"';

const firstPrompt = (line: string): string | null => {
  const parsed = JSON.parse(line) as {type?: string; isMeta?: boolean; message?: {content?: unknown}};
  const content = parsed.message?.content;
  const raw = typeof content === "string" ? content
    : Array.isArray(content) ? (content as {type?: string; text?: string}[]).find((block) => block.type === "text")?.text ?? null : null;
  const text = parsed.type !== "user" || parsed.isMeta === true || raw === null ? null : userText(raw);
  return text === null ? null : text.replace(/\s+/g, " ").slice(0, PROMPT_CHARS);
};

const step = (names: Names, line: string): Names => {
  if (line.startsWith(CUSTOM)) {
    return {...names, custom: (JSON.parse(line) as {customTitle: string}).customTitle};
  }
  if (line.startsWith(AI)) {
    return {...names, ai: (JSON.parse(line) as {aiTitle: string}).aiTitle};
  }
  if (line.startsWith(AGENT)) {
    return {...names, agent: (JSON.parse(line) as {agentSetting?: string}).agentSetting ?? null};
  }
  return names.prompt === null && line.includes('"type":"user"') ? {...names, prompt: firstPrompt(line)} : names;
};

const readNames = transcriptFold<Names>({custom: null, ai: null, prompt: null, agent: null}, step);

/** `titleIsPrompt`: nobody named the session, so the list may call it after its card (web/src/session/card-name.ts). */
export const sessionNames = async (file: string): Promise<{title: string | null; agent: string | null; titleIsPrompt: boolean}> => {
  const {custom, ai, prompt, agent} = await readNames(file);
  return {title: custom ?? ai ?? prompt, agent, titleIsPrompt: custom === null && ai === null && prompt !== null};
};

/** Names a session the way `/rename` does: a custom-title line appended to its transcript. */
export const renameSession = async (file: string, sessionId: string, title: string): Promise<void> => {
  const before = await stat(file);
  await appendFile(file, `${JSON.stringify({type: "custom-title", customTitle: title, sessionId})}\n`);
  // A rename is not activity: the old mtime keeps a closed session from reading as terminal-active.
  // shortcut: a live session writing in the same instant loses that write's mtime until its next one; fine at one write per turn.
  await utimes(file, before.atimeMs / 1000, before.mtimeMs / 1000);
};
