import {stat} from "node:fs/promises";
import path from "node:path";
import type {SessionSummary} from "../../shared/sessions.js";
import {sessionCost} from "../transcripts/cost.js";
import {sessionTitle} from "../transcripts/title.js";
import {sessionLiveness} from "./liveness.js";
import {panelState} from "./manager.js";
import {sessionSource} from "./source.js";
import {allTranscripts, type FoundTranscript} from "./transcript.js";

/** Every session of this project as the panel lists it: account, name, activity, liveness and cost. */

const summarize = async (found: FoundTranscript): Promise<SessionSummary> => {
  const sessionId = path.basename(found.path, ".jsonl");
  const [info, cost, title, liveness] = await Promise.all([
    stat(found.path), sessionCost(found.path), sessionTitle(found.path), sessionLiveness(sessionId),
  ]);
  return {
    sessionId,
    source: sessionSource(sessionId),
    configDir: panelState(sessionId)?.configDir ?? found.configDir,
    title,
    firstSeenAt: info.birthtime.toISOString(),
    lastActivityAt: info.mtime.toISOString(),
    liveness,
    costUSD: cost?.totalCostUSD ?? null,
    models: cost?.models ?? [],
  };
};

// Batches bound the memory of a first listing, when every transcript's title is read from the start.
// shortcut: fixed batches, not a pool; a slow file holds up its batch, fine for a 3 s poll.
const BATCH = 8;

const listAll = async (): Promise<SessionSummary[]> => {
  const found = await allTranscripts();
  const summaries: SessionSummary[] = [];
  for (let start = 0; start < found.length; start += BATCH) {
    summaries.push(...await Promise.all(found.slice(start, start + BATCH).map(summarize)));
  }
  return summaries;
};

// Polls that overlap (several tabs, or a slow first listing) share one listing.
let listing: Promise<SessionSummary[]> | null = null;

export const allSessions = (): Promise<SessionSummary[]> => {
  listing ??= listAll().finally(() => { listing = null; });
  return listing;
};
