import type {CardIndex} from "../../../shared/cards";
import type {SessionSummary} from "../../../shared/sessions";

/**
 * A session started on a card has only its first message for a name ("Do the work on card JOB-137: /Users/…").
 * In that card's worktree it is shown as "JOB-137 · <card title>" instead (MD-039). Nothing is written to the
 * transcript, so a name from `/rename` or Claude Code still wins. Done here, not in the listing: the page already
 * holds the card index, and reading it on the server made each 3 s poll several times slower.
 */
export const nameAfterCards = (sessions: SessionSummary[], index: CardIndex | null): SessionSummary[] => {
  const titles = new Map(index?.cards.map((card) => [card.id, card.title]) ?? []);
  return sessions.map((session) => {
    const id = session.worktree?.cardId ?? null;
    const title = id === null ? null : titles.get(id) ?? null;
    return id !== null && title !== null && session.titleIsPrompt && new RegExp(`\\b${id}\\b`).test(session.title ?? "")
      ? {...session, title: `${id} · ${title}`} : session;
  });
};
