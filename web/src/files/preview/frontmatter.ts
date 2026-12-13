import {parse} from "yaml";

/**
 * A markdown file's YAML frontmatter split from its body. Pure. Agents, skills and cards
 * all open with one; a block that is not valid YAML is reported, never dropped.
 */

export type Frontmatter =
  | {kind: "none"}
  | {kind: "data"; raw: string; data: unknown}
  | {kind: "invalid"; raw: string; error: string};

export type SplitMarkdown = {frontmatter: Frontmatter; body: string};

// "---" on the first line, the closing "---" on a line of its own (CRLF files included).
const BLOCK = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export const splitMarkdown = (text: string): SplitMarkdown => {
  const match = BLOCK.exec(text);
  if (match === null) {
    return {frontmatter: {kind: "none"}, body: text};
  }
  const raw = match[1];
  const body = text.slice(match[0].length);
  try {
    return {frontmatter: {kind: "data", raw, data: parse(raw) as unknown}, body};
  } catch (error) {
    return {frontmatter: {kind: "invalid", raw, error: error instanceof Error ? error.message : String(error)}, body};
  }
};

/** "appliesTo" → "applies to", "supersededBy" → "superseded by", "decided_at" → "decided at". */
export const keyLabel = (key: string): string =>
  key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase();
