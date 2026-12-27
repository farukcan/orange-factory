import type {ReactNode} from "react";
import type {SessionSummary} from "../../../shared/sessions";
import {SessionName} from "../components/SessionName";
import {Chip} from "../components/ui";
import {useI18n} from "../i18n/context";
import {sessionHref} from "../router";
import {LIVENESS_TONE} from "../session/liveness-tone";
import {TurnBadge} from "./TurnBadge";

/** A session beside a card: its name (a link), agent and state; `children` go under them. */
export const SessionLine = ({session, children}: {session: SessionSummary; children: ReactNode}) => {
  const {t} = useI18n();
  return (
    <div className="work-session">
      <a href={sessionHref(session.sessionId)}><SessionName session={session} /></a>
      <span className="row">
        {session.agent !== null && <span className="badge">{session.agent}</span>}
        {session.turn === null ? <Chip tone={LIVENESS_TONE[session.liveness]}>{t.liveness[session.liveness]}</Chip>
          : <TurnBadge turn={session.turn} short={false} />}
      </span>
      {children}
    </div>
  );
};
