import {open, stat} from "node:fs/promises";

/** Byte-level reads of append-only JSONL transcripts that can grow to hundreds of MB. */

export type LineChunk = {lines: {text: string; offset: number}[]; nextOffset: number};

const linesOf = (buffer: Buffer, offset: number): LineChunk => {
  const end = buffer.lastIndexOf(0x0a);
  if (end === -1) {
    return {lines: [], nextOffset: offset};
  }
  const lines: {text: string; offset: number}[] = [];
  let start = 0;
  while (start <= end) {
    const newline = buffer.indexOf(0x0a, start);
    if (newline > start) {
      lines.push({text: buffer.toString("utf8", start, newline), offset: offset + start});
    }
    start = newline + 1;
  }
  return {lines, nextOffset: offset + end + 1};
};

/**
 * Complete lines from `offset`, reading about `maxBytes` (more only to finish a line longer than
 * that); a half-written final line waits for the next read. The window doubles, so it ends.
 */
export const readLinesUpTo = async (file: string, offset: number, maxBytes: number): Promise<LineChunk> => {
  const {size} = await stat(file);
  const handle = await open(file, "r");
  try {
    for (let window = maxBytes; ; window *= 2) {
      const length = Math.min(window, size - offset);
      if (length <= 0) {
        return {lines: [], nextOffset: offset};
      }
      const buffer = Buffer.alloc(length);
      await handle.read(buffer, 0, length, offset);
      const chunk = linesOf(buffer, offset);
      if (chunk.nextOffset > offset || offset + length === size) {
        return chunk;
      }
    }
  } finally {
    await handle.close();
  }
};

/** Complete lines from `offset` to the last newline; a half-written final line waits for the next read. */
export const readLinesFrom = (file: string, offset: number): Promise<LineChunk> =>
  readLinesUpTo(file, offset, Number.MAX_SAFE_INTEGER);

/**
 * The last complete line `matches` accepts, searched from the end in growing windows so a large
 * file is only read in full when the line is old or absent. A half-written final line is skipped.
 */
export const findLastLine = async (file: string, matches: (line: string) => boolean): Promise<string | null> => {
  const {size} = await stat(file);
  const handle = await open(file, "r");
  try {
    for (let window = 256 * 1024; ; window *= 4) {
      const start = Math.max(0, size - window);
      const buffer = Buffer.alloc(size - start);
      await handle.read(buffer, 0, buffer.length, start);
      // The piece after the final newline is empty, or a line still being written.
      const pieces = buffer.toString("utf8").split("\n").slice(0, -1);
      // A window that starts mid-line cuts its first line; only trust it when whole.
      const found = (start === 0 ? pieces : pieces.slice(1)).reverse().find(matches);
      if (found !== undefined) {
        return found;
      }
      if (start === 0) {
        return null;
      }
    }
  } finally {
    await handle.close();
  }
};
