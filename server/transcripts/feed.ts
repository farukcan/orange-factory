import type {SessionStreamMessage, TimelineEvent} from "../../shared/sessions.js";
import {INITIAL_EVENTS} from "../config.js";
import {statOrNull} from "../fs-utils.js";
import {parseLine} from "./events.js";
import {readLinesFrom} from "./read.js";

/**
 * A transcript's timeline for a live view: each step sends the events appended since the last
 * one. The first step sends the newest INITIAL_EVENTS and says how many older ones it left out.
 * Used for a session's own transcript and for its subagents'.
 */

export type Send = (message: SessionStreamMessage) => void;

type Parsed = {events: TimelineEvent[]; errors: string[]};

/** One bad line (a corrupt write) is reported and skipped; it must not end the stream for good. */
export const toEvents = (imageBase: string, lines: {text: string; offset: number}[]): Parsed => {
  const results = lines.filter((line) => line.text.includes('"type":"user"') || line.text.includes('"type":"assistant"')
    || line.text.includes('"hook_additional_context"'))
    .map((line): TimelineEvent[] | string => {
      try {
        return parseLine(line.text, {imageBase, offset: line.offset});
      } catch (error) {
        return `unreadable transcript line at byte ${line.offset}: ${(error as Error).message}`;
      }
    });
  return {
    events: results.flatMap((result) => (typeof result === "string" ? [] : result)),
    errors: results.filter((result): result is string => typeof result === "string"),
  };
};

/** A transcript not written yet (a panel session just started) sends nothing until it appears. */
export const eventFeed = (file: string, imageBase: string, send: Send): (() => Promise<void>) => {
  let offset = 0;
  let first = true;
  return async () => {
    if (await statOrNull(file) === null) {
      return;
    }
    const chunk = await readLinesFrom(file, offset);
    offset = chunk.nextOffset;
    const {events, errors} = toEvents(imageBase, chunk.lines);
    errors.forEach((message) => send({type: "stream_error", message}));
    if (first || events.length > 0) {
      const hidden = first ? Math.max(0, events.length - INITIAL_EVENTS) : 0;
      send({type: "events", events: events.slice(hidden), hidden});
      first = false;
    }
  };
};
