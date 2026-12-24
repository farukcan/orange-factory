import {CircleCheck, CirclePause, CircleQuestionMark, CircleX, TriangleAlert} from "lucide-react";
import type {Card, CardClass} from "../../../shared/cards";
import type {SessionTurn} from "../../../shared/sessions";
import {useI18n} from "../i18n/context";
import {useSessions} from "../session/SessionsContext";
import {leftOpen} from "./card-work";

/** A session whose turn is over and left changes: the agent waits for the human (MD-016). An icon and a text, never colour alone. */

const ICON = {done: CircleCheck, stopped: CirclePause, error: CircleX, unknown: CircleQuestionMark};

/** `short`: only the count, where room is tight (kanban). */
export const TurnBadge = ({turn, short}: {turn: SessionTurn | null; short: boolean}) => {
  const {t} = useI18n();
  if (turn === null) {
    return null;
  }
  const Icon = ICON[turn.state];
  const label = t.turnLabel(turn.state, turn.files);
  return (
    <span className={`turn turn-${turn.state}`} title={short ? `${label}. ${t.turnHint}` : t.turnHint}>
      <Icon size={12} aria-hidden="true" />{short ? t.turnShort(turn.state, turn.files) : label}
    </span>
  );
};

/** The badge of the card's worktree, if a session there waits for the human. */
export const CardTurn = ({cardId}: {cardId: string}) => {
  const waiting = useSessions().sessions.data?.find((session) => session.worktree?.cardId === cardId && session.turn !== null);
  return <TurnBadge turn={waiting?.turn ?? null} short />;
};

/**
 * The mark of a card that reads as finished while its worktree is still open (MD-027).
 * shortcut: knows the worktree from its sessions, so one without any is marked on the card page only; list worktrees in the API if that is missed.
 */
export const CardLeftOpen = ({cls, card}: {cls: CardClass; card: Card}) => {
  const {t} = useI18n();
  const present = useSessions().sessions.data?.some(({worktree}) => worktree?.cardId === card.id && worktree.present) ?? false;
  return leftOpen(cls, card, present)
    ? <span className="turn turn-open" title={t.leftOpenHint}><TriangleAlert size={12} aria-hidden="true" />{t.leftOpen}</span>
    : null;
};
