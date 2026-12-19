import {CircleCheck, CirclePause, CircleQuestionMark, CircleX} from "lucide-react";
import type {SessionTurn} from "../../../shared/sessions";
import {useI18n} from "../i18n/context";
import {useSessions} from "../session/SessionsContext";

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
