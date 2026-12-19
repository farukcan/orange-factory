import type {Card, CardClass, WorkEvent} from "../../../shared/cards";
import type {SessionSummary} from "../../../shared/sessions";
import type {CardMove} from "../../../shared/work";

/** What the card's class says the panel may do to it, and the sessions of its worktree. Pure. */

/** The status change `event` makes on the card now; null when its class has no such move. Mirrors server/cards/work.ts, which decides. */
export const cardMove = (cls: CardClass, card: Card, event: WorkEvent): CardMove => {
  const work = cls.settings?.work ?? null;
  const from = work === null ? null : card.data[work.field];
  const to = typeof from === "string" ? work?.[event]?.[from] : undefined;
  return typeof from === "string" && to !== undefined ? {from, to} : null;
};

/** The sessions that ran in the card's worktree, in the order they started (MD-005). */
export const workSessions = (sessions: SessionSummary[], cardId: string): SessionSummary[] =>
  sessions.filter((session) => session.worktree?.cardId === cardId).sort((a, b) => a.firstSeenAt.localeCompare(b.firstSeenAt));
