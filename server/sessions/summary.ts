import {stat} from "node:fs/promises";
import path from "node:path";
import type {SessionSummary, SessionTurn} from "../../shared/sessions.js";
import {sessionCost} from "../transcripts/cost.js";
import {sessionNames} from "../transcripts/title.js";
import {turnOver} from "../work/turn.js";
import {livenessOf} from "./liveness.js";
import {panelState} from "./manager.js";
import {sessionSource} from "./source.js";
import {allTranscripts, findTranscript, type FoundTranscript} from "./transcript.js";

/** Every session of this project and its worktrees as the panel lists it: account, name, agent, activity, liveness, turn and cost. */

type Listed = {summary: Omit<SessionSummary, "turn">; transcriptPath: string};

const summarize = async (found: FoundTranscript): Promise<Listed> => {
  const sessionId = path.basename(found.path, ".jsonl");
  const [info, cost, names, liveness] = await Promise.all([
    stat(found.path), sessionCost(found.path), sessionNames(found.path), livenessOf(sessionId, found),
  ]);
  const summary = {
    sessionId,
    source: sessionSource(sessionId),
    configDir: panelState(sessionId)?.configDir ?? found.configDir,
    ...names,
    worktree: found.folder.worktree,
    firstSeenAt: info.birthtime.toISOString(),
    lastActivityAt: info.mtime.toISOString(),
    liveness,
    costUSD: cost?.totalCostUSD ?? null,
    models: cost?.models ?? [],
  };
  return {summary, transcriptPath: found.path};
};

/** The session that wrote last in its worktree; each one in the main folder, where a turn is counted by the session's own edits. */
const speaksForFolder = ({summary}: Listed, all: Listed[]): boolean => summary.worktree === null
  || !all.some((other) => other.summary.worktree?.path === summary.worktree?.path && other.summary.lastActivityAt > summary.lastActivityAt);

// Batches bound the memory of a first listing, when every transcript's title is read from the start.
// shortcut: fixed batches, not a pool; a slow file holds up its batch, fine for a 3 s poll.
const BATCH = 8;

const listAll = async (): Promise<SessionSummary[]> => {
  const found = await allTranscripts();
  const listed: Listed[] = [];
  for (let start = 0; start < found.length; start += BATCH) {
    listed.push(...await Promise.all(found.slice(start, start + BATCH).map(summarize)));
  }
  return Promise.all(listed.map(async (item) =>
    ({...item.summary, turn: speaksForFolder(item, listed) ? await turnOver(item.summary, item.transcriptPath) : null})));
};

/** One session's turn, read now: never from a listing that began before the turn ended. */
export const sessionTurn = async (sessionId: string): Promise<SessionTurn | null> => {
  const found = await findTranscript(sessionId);
  if (found === null) {
    return null;
  }
  const {summary, transcriptPath} = await summarize(found);
  return turnOver(summary, transcriptPath);
};

// Polls that overlap (several tabs, or a slow first listing) share one listing.
let listing: Promise<SessionSummary[]> | null = null;

export const allSessions = (): Promise<SessionSummary[]> => {
  listing ??= listAll().finally(() => { listing = null; });
  return listing;
};
