/** The parts of a Claude Code transcript line (JSONL) the timeline reads. */

export type ImageSource = {type?: string; media_type?: string; data?: string};

export type Block = {type: string; text?: string; id?: string; name?: string; input?: unknown;
  tool_use_id?: string; is_error?: boolean; content?: unknown; source?: ImageSource};

export type Line = {type?: string; uuid?: string; timestamp?: string; isMeta?: boolean;
  message?: {content?: string | Block[]}; attachment?: {type?: string; content?: unknown}};

export const blocksOf = (line: Line): Block[] => {
  const content = line.message?.content;
  return typeof content === "string" ? [{type: "text", text: content}] : content ?? [];
};

/** The blocks a tool returned; a plain-string result has none. */
export const resultBlocks = (block: Block): Block[] => (Array.isArray(block.content) ? block.content as Block[] : []);

/** The pictures one block carries: itself when pasted into a message, or those in a tool's result. */
export const blockImages = (block: Block): Block[] =>
  block.type === "image" ? [block] : block.type === "tool_result" ? resultBlocks(block).filter((inner) => inner.type === "image") : [];

/**
 * Every picture in a line, in block order. Image URLs number them in this order, so the timeline
 * (which writes the URLs) and the image route (which serves them) must both count with it.
 */
export const lineImages = (line: Line): Block[] => blocksOf(line).flatMap(blockImages);
