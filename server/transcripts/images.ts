import {open} from "node:fs/promises";
import {lineImages, type Line} from "./line.js";

/** One picture out of a transcript: the line at a byte offset, the n-th picture in it (see lineImages). */

export type TranscriptImage = {mediaType: string; bytes: Uint8Array<ArrayBuffer>};

export class ImageNotFoundError extends Error {}

const CHUNK = 1024 * 1024;
// A line with several screenshots runs to a few MB; far past that, the offset is not a line start.
const MAX_LINE_BYTES = 64 * CHUNK;
// Raster types only: an SVG served from the panel's origin could run script.
const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);

const readLineAt = async (file: string, offset: number): Promise<string> => {
  const handle = await open(file, "r");
  try {
    const before = Buffer.alloc(1);
    if (offset > 0 && ((await handle.read(before, 0, 1, offset - 1)).bytesRead !== 1 || before[0] !== 0x0a)) {
      throw new ImageNotFoundError(`byte ${offset} of ${file} does not start a line`);
    }
    const parts: Buffer[] = [];
    for (let read = 0; read < MAX_LINE_BYTES; read += CHUNK) {
      const chunk = Buffer.alloc(CHUNK);
      const {bytesRead} = await handle.read(chunk, 0, CHUNK, offset + read);
      const end = chunk.subarray(0, bytesRead).indexOf(0x0a);
      if (end !== -1) {
        return Buffer.concat([...parts, chunk.subarray(0, end)]).toString("utf8");
      }
      if (bytesRead < CHUNK) {
        throw new ImageNotFoundError(`no complete line at byte ${offset} of ${file}`);
      }
      parts.push(chunk);
    }
    throw new ImageNotFoundError(`the line at byte ${offset} of ${file} runs past ${MAX_LINE_BYTES} bytes`);
  } finally {
    await handle.close();
  }
};

export const transcriptImage = async (file: string, offset: number, index: number): Promise<TranscriptImage> => {
  const text = await readLineAt(file, offset);
  let line: Line;
  try {
    line = JSON.parse(text) as Line;
  } catch (error) {
    throw new ImageNotFoundError(`the line at byte ${offset} of ${file} is not JSON: ${(error as Error).message}`);
  }
  const source = lineImages(line)[index]?.source;
  const mediaType = source?.media_type ?? "";
  if (source?.type !== "base64" || source.data === undefined || !IMAGE_TYPES.has(mediaType)) {
    throw new ImageNotFoundError(`no base64 raster image #${index} in the line at byte ${offset} of ${file}`);
  }
  return {mediaType, bytes: new Uint8Array(Buffer.from(source.data, "base64"))};
};
