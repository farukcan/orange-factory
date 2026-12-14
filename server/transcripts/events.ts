import type {TimelineEvent} from "../../shared/sessions.js";
import {blockImages, blocksOf, resultBlocks, type Block, type Line} from "./line.js";
import {toolInput} from "./tool-input.js";
import {panelMessages, userText} from "./user-text.js";

/**
 * Turns transcript JSONL lines into timeline events. Only what a person reads is kept: their
 * messages (with pasted pictures), the panel's messages a hook delivered, Claude's text,
 * tool calls and their results (with the pictures they returned). Thinking, bookkeeping lines and
 * injected reminders are dropped.
 */

/**
 * Where a line sits: its pictures are served under `imageBase` (the session's or a subagent's API
 * path) by byte offset and position in the line.
 */
export type LineOrigin = {imageBase: string; offset: number};

const RESULT_LIMIT = 4000;

const resultText = (content: unknown): string => {
  if (typeof content === "string") {
    return content.slice(0, RESULT_LIMIT);
  }
  return resultBlocks({type: "tool_result", content})
    .filter((block) => block.type !== "image")
    .map((block) => (block.type === "text" ? block.text ?? "" : `[${block.type}]`))
    .join("\n")
    .slice(0, RESULT_LIMIT);
};

/** Hook output carrying panel messages: PostToolUse context (an attachment) or a held Stop (a meta user line). */
const panelEvents = (line: Line, at: string, base: string): TimelineEvent[] => {
  const content = line.type === "attachment" && line.attachment?.type === "hook_additional_context"
    ? line.attachment.content : line.message?.content;
  const texts = Array.isArray(content) ? content.map((item: string | Block) => (typeof item === "string" ? item : item.text ?? ""))
    : typeof content === "string" ? [content] : [];
  return texts.flatMap(panelMessages).map((text, index): TimelineEvent =>
    ({kind: "user", id: `${base}:panel${index}`, at, text, via: "panel", images: []}));
};

export const parseLine = (raw: string, origin: LineOrigin): TimelineEvent[] => {
  const line = JSON.parse(raw) as Line;
  const at = line.timestamp;
  if (at === undefined) {
    return [];
  }
  const base = line.uuid ?? at;
  if (line.type === "attachment" || (line.type === "user" && line.isMeta === true)) {
    return panelEvents(line, at, base);
  }
  if (line.type !== "user" && line.type !== "assistant") {
    return [];
  }
  const blocks = blocksOf(line);
  // Image URLs number the line's pictures in block order (see lineImages): block i starts at firsts[i].
  const firsts = blocks.map((_, index) => blocks.slice(0, index).reduce((sum, block) => sum + blockImages(block).length, 0));
  const urls = (index: number): string[] => blockImages(blocks[index])
    .map((_, n) => `${origin.imageBase}/images/${origin.offset}/${firsts[index] + n}`);
  const events = blocks.flatMap((block, index): TimelineEvent[] => {
    const id = `${base}:${index}`;
    if (block.type === "tool_use" && block.name !== undefined && block.id !== undefined) {
      return [{kind: "tool", id: block.id, at, tool: block.name, input: toolInput(block.input)}];
    }
    if (block.type === "tool_result" && block.tool_use_id !== undefined) {
      return [{kind: "tool_result", id, at, toolUseId: block.tool_use_id, isError: block.is_error === true,
        text: resultText(block.content), images: urls(index)}];
    }
    if (line.type === "assistant" && block.type === "text" && (block.text ?? "").trim() !== "") {
      return [{kind: "assistant", id, at, text: block.text ?? ""}];
    }
    return [];
  });
  if (line.type === "assistant") {
    return events;
  }
  // A person's message: its text blocks and pasted pictures make one event.
  const typed = blocks.flatMap((block) => (block.type === "text" ? [userText(block.text ?? "")] : []))
    .filter((text): text is string => text !== null);
  const pasted = blocks.flatMap((block, index) => (block.type === "image" ? urls(index) : []));
  return typed.length === 0 && pasted.length === 0 ? events
    : [...events, {kind: "user", id: `${base}:user`, at, text: typed.join("\n\n"), via: "prompt", images: pasted}];
};
