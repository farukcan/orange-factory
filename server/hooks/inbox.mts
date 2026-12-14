import {randomUUID} from "node:crypto";
import {mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync} from "node:fs";
import path from "node:path";
import type {QueuedMessage} from "../../shared/sessions.js";

/**
 * Messages the panel queues for a session it does not host (one open in a terminal); the
 * panel-inbox hook hands them over during a turn, panel-wait while it idles. One JSON file per
 * message in .orange-factory/cache/inbox/, <sessionId>.<id>.json. Taking one renames it first, so
 * two takers (hooks, or a hook and a cancel) cannot both have it. Node built-ins only: `hooks
 * install` copies the compiled .mjs into the project, where the hooks import it.
 */

/** The tag each message travels in; the panel's timeline finds delivered messages by it. */
export const PANEL_TAG = "panel-message";

export class MessageGoneError extends Error {}

export const inboxDir = (root: string): string => path.join(root, ".orange-factory", "cache", "inbox");

const fileOf = (root: string, sessionId: string, id: string): string => path.join(inboxDir(root), `${sessionId}.${id}.json`);

const isMissing = (error: unknown): boolean => (error as NodeJS.ErrnoException).code === "ENOENT";

/** File names of a session's queued messages, oldest first (ids start with the queue time). */
const namesFor = (root: string, sessionId: string): string[] => {
  try {
    return readdirSync(inboxDir(root)).filter((name) => name.startsWith(`${sessionId}.`) && name.endsWith(".json")).sort();
  } catch (error) {
    if (isMissing(error)) {
      return [];
    }
    throw error;
  }
};

export const enqueueMessage = (root: string, sessionId: string, text: string): QueuedMessage => {
  if (text.includes(`</${PANEL_TAG}>`)) {
    throw new Error(`a panel message cannot contain "</${PANEL_TAG}>": it would end the message early`);
  }
  // Zero-padded time first, so names sort by queue time; the suffix separates one millisecond's messages.
  const id = `${String(Date.now()).padStart(15, "0")}-${randomUUID().slice(0, 8)}`;
  const message: QueuedMessage = {id, sessionId, text, queuedAt: new Date().toISOString()};
  const dir = inboxDir(root);
  mkdirSync(dir, {recursive: true});
  // Written under a dot name the hook's glob skips, then renamed: never read half-written.
  const temp = path.join(dir, `.${randomUUID()}.tmp`);
  writeFileSync(temp, JSON.stringify(message));
  renameSync(temp, fileOf(root, sessionId, id));
  return message;
};

/** What is still waiting. A message taken between the listing and the read is simply delivered. */
export const queuedMessages = (root: string, sessionId: string): QueuedMessage[] =>
  namesFor(root, sessionId).flatMap((name) => {
    try {
      return [JSON.parse(readFileSync(path.join(inboxDir(root), name), "utf8")) as QueuedMessage];
    } catch (error) {
      if (isMissing(error)) {
        return [];
      }
      throw error;
    }
  });

export const cancelMessage = (root: string, sessionId: string, id: string): void => {
  try {
    unlinkSync(fileOf(root, sessionId, id));
  } catch (error) {
    if (isMissing(error)) {
      throw new MessageGoneError(`message ${id} of session ${sessionId} is no longer queued: it was delivered or cancelled`);
    }
    throw error;
  }
};

/** Takes every message queued for the session, oldest first; a taken message leaves the inbox. */
export const takeMessages = (root: string, sessionId: string): QueuedMessage[] =>
  namesFor(root, sessionId).flatMap((name) => {
    const file = path.join(inboxDir(root), name);
    const taken = `${file}.taken-${process.pid}`;
    try {
      renameSync(file, taken);
    } catch (error) {
      // Another hook, or a cancel from the panel, got there first.
      if (isMissing(error)) {
        return [];
      }
      throw error;
    }
    const message = JSON.parse(readFileSync(taken, "utf8")) as QueuedMessage;
    unlinkSync(taken);
    return [message];
  });

/** The text Claude receives for a batch of panel messages. */
export const messagesForClaude = (messages: QueuedMessage[]): string => [
  "The user sent this from the Orange Factory panel. Treat it as their own message, typed here:",
  ...messages.map((message) => `<${PANEL_TAG}>${message.text}</${PANEL_TAG}>`),
].join("\n");
