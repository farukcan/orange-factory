import {PANEL_TAG} from "../hooks/inbox.mjs";

/** What a person typed, out of the user-side text Claude Code records around it. */

const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;
const PANEL_MESSAGE = new RegExp(`<${PANEL_TAG}>([\\s\\S]*?)</${PANEL_TAG}>`, "g");

/** A user's typed text; slash commands collapse to "/name args". Null for injected content. */
export const userText = (raw: string): string | null => {
  const command = raw.match(/<command-name>([\s\S]*?)<\/command-name>/);
  if (command !== null) {
    const args = raw.match(/<command-args>([\s\S]*?)<\/command-args>/);
    return `${command[1].trim()} ${args?.[1].trim() ?? ""}`.trim();
  }
  const text = raw.replace(REMINDER, "").trim();
  if (text === "" || text.startsWith("<local-command") || text.startsWith("Caveat:") || text.startsWith("<task-notification")) {
    return null;
  }
  return text;
};

/** The panel's messages inside hook output (see server/hooks/inbox.mts), in order. */
export const panelMessages = (raw: string): string[] => [...raw.matchAll(PANEL_MESSAGE)].map((match) => match[1]);
