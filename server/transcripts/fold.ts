import {stat} from "node:fs/promises";
import {readLinesUpTo} from "./read.js";

/**
 * A value built up from every line of a transcript. Transcripts only grow, so each read goes on from
 * where the last one stopped; a file that shrank (replaced by a move) is read again.
 */

type Folded<T> = {offset: number; size: number; value: T};

// A first read of a 100 MB transcript goes in chunks so it never sits in memory whole.
const CHUNK_BYTES = 8 * 1024 * 1024;
// shortcut: past 64 chunks (512 MB) in one call the rest waits for the next poll; fine for transcripts.
const MAX_CHUNKS = 64;

/** A reader that folds a file's lines with `step` (pure) and remembers where it stopped in each file. */
export const transcriptFold = <T>(initial: T, step: (value: T, line: string) => T): ((file: string) => Promise<T>) => {
  const states = new Map<string, Folded<T>>();
  return async (file) => {
    const {size} = await stat(file);
    const known = states.get(file);
    let state = known !== undefined && known.size <= size ? {...known, size} : {offset: 0, size, value: initial};
    for (let count = 0; count < MAX_CHUNKS && state.offset < size; count += 1) {
      const chunk = await readLinesUpTo(file, state.offset, CHUNK_BYTES);
      if (chunk.nextOffset === state.offset) {
        break;
      }
      state = {size, offset: chunk.nextOffset, value: chunk.lines.reduce((value, line) => step(value, line.text), state.value)};
    }
    states.set(file, state);
    return state.value;
  };
};
