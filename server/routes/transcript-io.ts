import type {Context} from "hono";
import {streamSSE} from "hono/streaming";
import type {SessionStreamMessage} from "../../shared/sessions.js";
import {fail} from "../http.js";
import {ImageNotFoundError, transcriptImage} from "../transcripts/images.js";

/** Route halves shared by a session and its subagents: a transcript's live stream and its pictures. */

type Tail = (send: (message: SessionStreamMessage) => void, signal: AbortSignal) => Promise<void>;

const requireCount = (value: string, name: string): number => {
  if (!/^\d{1,12}$/.test(value)) {
    fail(400, `${name} must be a whole number, got "${value}"`);
  }
  return Number(value);
};

/** Server-sent events until the browser leaves; `context` names the transcript in the error log. */
export const tailResponse = (c: Context, context: {[key: string]: string}, tail: Tail): Response =>
  streamSSE(c, async (stream) => {
    const aborted = new AbortController();
    stream.onAbort(() => aborted.abort());
    await tail((message) => {
      void stream.writeSSE({data: JSON.stringify(message)});
    }, aborted.signal);
  }, async (error, stream) => {
    // The browser reconnects on its own; tell it why the stream ended first.
    console.error("transcript stream failed", {...context, error: error.message});
    await stream.writeSSE({data: JSON.stringify({type: "stream_error", message: `stream ended: ${error.message}`})});
  });

/** The picture the route's `:offset` and `:index` name in `file` (see lineImages). */
export const imageResponse = async (c: Context, file: string): Promise<Response> => {
  try {
    const image = await transcriptImage(file, requireCount(c.req.param("offset") ?? "", "offset"), requireCount(c.req.param("index") ?? "", "index"));
    // A transcript only grows: the bytes at an offset never change.
    return c.body(image.bytes, 200, {"content-type": image.mediaType, "cache-control": "private, max-age=86400, immutable"});
  } catch (error) {
    if (error instanceof ImageNotFoundError || (error as NodeJS.ErrnoException).code === "ENOENT") {
      fail(404, (error as Error).message);
    }
    throw error;
  }
};
