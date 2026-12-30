import type {Card, CardClass, WorkEvent} from "../../../shared/cards";
import type {GitChange} from "../../../shared/git";
import type {SessionSummary} from "../../../shared/sessions";
import {QA_FIELD, type CardMove} from "../../../shared/work";

/** What the card's class says the panel may do to it, the sessions of its worktree and what a new one would miss. Pure. */

/** The status change `event` makes on the card now; null when its class has no such move. Mirrors server/cards/work.ts, which decides. */
export const cardMove = (cls: CardClass, card: Card, event: WorkEvent): CardMove => {
  const work = cls.settings?.work ?? null;
  const from = work === null ? null : card.data[work.field];
  const to = typeof from === "string" ? work?.[event]?.[from] : undefined;
  return typeof from === "string" && to !== undefined ? {from, to} : null;
};

/** Whether moving a card by hand to `column` of a kanban by `field` asks to start the stage's agent: a stage marked `auto` (HD-014). */
export const asksToStart = (cls: CardClass, field: string, column: string): boolean => {
  const work = cls.settings?.work ?? null;
  return work?.field === field && work.auto?.includes(column) === true;
};

/** The stage the card is in while a session works on it: where `move` takes it, else where it is now; null without a flow. */
const workStage = (cls: CardClass, card: Card, move: CardMove): string | null => {
  const work = cls.settings?.work ?? null;
  const now = work === null ? null : card.data[work.field];
  return move?.to ?? (typeof now === "string" ? now : null);
};

/** The agent a session on the card starts as (SPEC-004): its stage's in the flow, else `fallback` (the last session's). */
export const stageAgent = (cls: CardClass, card: Card, move: CardMove, fallback: string | null): string | null => {
  const stage = workStage(cls, card, move);
  return (stage === null ? undefined : cls.settings?.work?.agents?.[stage]) ?? fallback;
};

/**
 * The session a send-back goes to unless another is picked (SPEC-004): where the stage the card goes back to has an
 * agent, that agent's last session, or none (a new one, started as that agent); else the last session.
 */
export const sendBackTarget = (cls: CardClass, card: Card, sessions: SessionSummary[]): SessionSummary | null => {
  const agent = stageAgent(cls, card, cardMove(cls, card, "send_back"), null);
  return (agent === null ? sessions.at(-1) : sessions.findLast((session) => session.agent === agent)) ?? null;
};

/** The move a session in that stage makes itself once its work is done (`by_agent`); null when the flow has none. */
export const agentMove = (cls: CardClass, card: Card, move: CardMove): {field: string; to: string} | null => {
  const work = cls.settings?.work ?? null;
  const stage = workStage(cls, card, move);
  const to = stage === null ? undefined : work?.by_agent?.[stage];
  return work === null || to === undefined ? null : {field: work.field, to};
};

/** The card's status when its class moves cards but the review's moves do not know this one, so nothing will move it; else null. */
export const outsideFlow = (cls: CardClass, card: Card): string | null => {
  const work = cls.settings?.work ?? null;
  const status = work === null ? null : String(card.data[work.field] ?? "—");
  const known = [...Object.entries(work?.review ?? {}), ...Object.entries(work?.send_back ?? {})].flat();
  return status === null || known.length === 0 || known.includes(status) ? null : status;
};

/** Whether the card's work is over: it is where its class's flow says a merge takes it. */
export const isFinished = (cls: CardClass, card: Card): boolean => {
  const work = cls.settings?.work ?? null;
  return work !== null && Object.values(work.merge ?? {}).some((target) => target === card.data[work.field]);
};

/** Whether the card is finished while its worktree is still on disk (`present`): merge or discard was forgotten (MD-027). */
export const leftOpen = (cls: CardClass, card: Card, present: boolean): boolean => present && isFinished(cls, card);

/** What QA last said of the card (MD-042); null when its class has no such field or it is empty. */
export const qaResult = (cls: CardClass, card: Card): "passed" | "failed" | null => {
  const value = cls.schema?.properties[QA_FIELD] === undefined ? null : card.data[QA_FIELD];
  return value === "passed" || value === "failed" ? value : null;
};

/** Whether one of them works now: nothing else may start there. */
export const isWorking = (sessions: SessionSummary[]): boolean =>
  sessions.some((session) => session.liveness === "panel_running" || session.liveness === "terminal_active");

/** The sessions that ran in the card's worktree, in the order they started (MD-005). */
export const workSessions = (sessions: SessionSummary[], cardId: string): SessionSummary[] =>
  sessions.filter((session) => session.worktree?.cardId === cardId).sort((a, b) => a.firstSeenAt.localeCompare(b.firstSeenAt));

/**
 * The sessions whose messages name the card, newest activity first, without those `workSessions` already lists.
 * shortcut: the search matches substrings, so JOB-100 also finds JOB-1000; match whole ids once a class passes 999.
 */
export const mentioningSessions = (sessions: SessionSummary[], results: ReadonlyMap<string, unknown>, cardId: string): SessionSummary[] =>
  sessions.filter((session) => results.has(session.sessionId) && session.worktree?.cardId !== cardId)
    .sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));

/**
 * The files with uncommitted content in the main folder that a new worktree will not have. Not the card folders: a session reads
 * those in the main folder, except a class at the project's top (server/work/session-args.ts). Not deleted files: the worktree has them.
 */
export const leftBehind = (changes: GitChange[], classPaths: string[]): string[] => {
  const shared = classPaths.filter((dir) => dir !== ".").map((dir) => `${dir}/`);
  return changes.filter((change) => (change.unstaged ?? change.staged) !== "D" && !shared.some((dir) => change.path.startsWith(dir)))
    .map((change) => change.path);
};
