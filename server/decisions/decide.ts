import type {Card, ClassRole} from "../../shared/cards.js";
import type {ContestRequest, DecideRequest, DecisionNotice} from "../../shared/decisions.js";
import {splitMarkdown, withFields} from "../../shared/markdown.js";
import {loadCardIndex} from "../cards/load.js";
import {rewriteCard} from "../cards/rewrite.js";
import {PANEL_TAG} from "../hooks/inbox.mjs";
import {fail, requireSessionId} from "../http.js";
import {notifySession, requireReachable} from "../sessions/deliver.js";

/**
 * The human's answers (docs/spec.md §5): a pending human decision gets decided, an active meeting
 * decision contested. The card is written only from the state it was read in, then the session that
 * asked (for a meeting decision: the meeting's moderator) hears of it.
 */

type Found = {card: Card; cards: Card[]};

const findCard = async (id: string, role: ClassRole): Promise<Found> => {
  const index = await loadCardIndex();
  const card = index.cards.find((candidate) => candidate.id === id) ?? fail(404, `no card ${id}`);
  if (index.classes.find((cls) => cls.path === card.classPath)?.settings?.role !== role) {
    fail(400, `${id} is not a ${role} card`);
  }
  return {card, cards: index.cards};
};

// The session field is written by an agent: a malformed one is an error to fix on the card, not skipped.
const sessionOf = (card: Card | undefined): string | null =>
  typeof card?.data.session === "string" && card.data.session !== "" ? requireSessionId(card.data.session) : null;

const writeFields = (card: Card, from: string, fields: Record<string, unknown>): Promise<void> => rewriteCard(card.path, (text) => {
  const {frontmatter} = splitMarkdown(text);
  const status = frontmatter.kind === "data" ? (frontmatter.data as {status?: unknown} | null)?.status : undefined;
  return status === from ? withFields(text, fields) : fail(409, `${card.id} is ${String(status)}, not ${from}: reload it`);
});

/** The message for the session, checked before the card is written: a refused message must not leave the card changed. */
const messageOf = (lines: string[]): string => {
  const text = lines.join("\n");
  return text.includes(`</${PANEL_TAG}>`) ? fail(400, `the decision, note or card title cannot contain </${PANEL_TAG}>`) : text;
};

const notice = (sessionId: string | null, text: string): Promise<DecisionNotice> =>
  sessionId === null ? Promise.resolve({kind: "none"}) : notifySession(sessionId, text);

export const decideHuman = async (request: DecideRequest): Promise<DecisionNotice> => {
  const {card} = await findCard(request.id, "human-decision");
  const sessionId = sessionOf(card);
  if (sessionId !== null) {
    await requireReachable(sessionId);
  }
  const note = request.note === "" ? undefined : request.note;
  const text = messageOf([`[human-decision] ${card.id} decided: ${card.title ?? card.slug}`, `Decision: ${request.decision}`,
    ...(note === undefined ? [] : [`Note: ${note}`]), `Card: ${card.path}`]);
  await writeFields(card, "pending", {status: "decided", decision: request.decision, note, decided_at: new Date().toISOString()});
  return notice(sessionId, text);
};

export const contestMeetingDecision = async (request: ContestRequest): Promise<DecisionNotice> => {
  const {card, cards} = await findCard(request.id, "meeting-decision");
  const sessionId = sessionOf(cards.find((candidate) => candidate.id === card.data.meeting));
  if (sessionId !== null) {
    await requireReachable(sessionId);
  }
  const text = messageOf([`[meeting-decision contested] ${card.id}: ${card.title ?? card.slug}`, `Note: ${request.note}`, `Card: ${card.path}`]);
  await writeFields(card, "active", {status: "contested", contest_note: request.note});
  return notice(sessionId, text);
};
