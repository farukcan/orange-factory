import type {SessionSummary} from "../../../shared/sessions";
import {shortId} from "../format";

/** A session's name in a list: two lines at most, its short id until it has a name. */

export type SessionNamed = Pick<SessionSummary, "sessionId" | "title">;

export const SessionName = ({session}: {session: SessionNamed}) => (session.title === null
  ? <span className="muted">{shortId(session.sessionId)}</span>
  : <span className="session-name" title={session.title}>{session.title}</span>);
