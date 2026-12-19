import type {SessionSummary} from "../../../shared/sessions";
import {cardHref} from "../router";

/** What a session is working on and as whom: its worktree's card (or branch, for one the panel did not open) and its agent. */
export const SessionOrigin = ({session: {worktree, agent}}: {session: SessionSummary}) => (
  worktree === null && agent === null ? null : (
    <span className="row">
      {worktree !== null && (worktree.cardId === null ? <span className="badge" title={worktree.path}>{worktree.branch ?? worktree.path}</span>
        // The row itself opens the session: the card link must not do both.
        : <a className="badge" href={cardHref(worktree.cardId)} title={worktree.path} onClick={(event) => event.stopPropagation()}>{worktree.cardId}</a>)}
      {agent !== null && <span className="badge">{agent}</span>}
    </span>
  )
);
