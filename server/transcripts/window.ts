import type {EventWindow} from "../../shared/sessions.js";
import {fail} from "../http.js";
import {toEvents} from "./feed.js";
import {readLinesFrom} from "./read.js";

/**
 * A transcript's events around one of them: what a jump from a search hit shows when the message is
 * older than the live view's newest events (docs/spec.md §4 "Arama"). Not live: read once.
 */

const SIDE = 200;

export const eventWindow = async (file: string, imageBase: string, eventId: string): Promise<EventWindow> => {
  const {events, errors} = toEvents(imageBase, (await readLinesFrom(file, 0)).lines);
  if (errors.length > 0) {
    // The live stream reports these lines to the browser; here they are only left out.
    console.error("event window skipped unreadable transcript lines", {file, errors});
  }
  const index = events.findIndex((event) => event.id === eventId);
  if (index === -1) {
    fail(404, `transcript ${file} has no event ${eventId}`);
  }
  const start = Math.max(0, index - SIDE);
  return {events: events.slice(start, index + SIDE + 1), hidden: start};
};
