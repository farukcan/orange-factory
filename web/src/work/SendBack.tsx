import {useEffect, useState} from "react";
import type {Card, CardClass} from "../../../shared/cards";
import type {SessionSummary} from "../../../shared/sessions";
import type {SendBackRequest, StartedWork} from "../../../shared/work";
import {messageOf, postJson} from "../api";
import {ErrorLine} from "../components/ui";
import {shortId} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, sessionHref, useLeaveGuard} from "../router";
import {useSessionFields} from "../session/SessionFields";
import {agentMove, cardMove, isWorking, sendBackTarget, stageAgent} from "./card-work";

/**
 * The review's one note, sent as one message (MD-014) to a session of the worktree (by default the last one of the
 * stage's agent, see sendBackTarget; a closed one is resumed) or to a new one there, on any agent.
 */

type Target = {card: Card; cls: CardClass; sessions: SessionSummary[]; root: string};
/** `typed`: what the human wrote, null until then: the box holds `firstNote` (the conflicts of a merge), else empty. */
type Props = Target & {firstNote: string; typed: string | null; onType: (note: string) => void};

type SendProps = Target & {target: SessionSummary | null; note: string; onSent: (sent: StartedWork) => void};

/** The settings a session needs when it has to be started or resumed, and the button. Keyed by its target. */
const Send = ({card, cls, sessions, root, target, note, onSent}: SendProps) => {
  const {t} = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const move = cardMove(cls, card, "send_back");
  // A new session starts as its stage's agent and is told the move it makes itself; one that ran keeps both.
  const done = target === null ? agentMove(cls, card, move) : null;
  const lastAgent = (target ?? sessions.at(-1))?.agent ?? null;
  const fields = useSessionFields(target === null ? {kind: "pick", exclude: null} : {kind: "own"}, target === null ? stageAgent(cls, card, move, lastAgent) : lastAgent);
  const doneSentence = done === null ? "" : `\n${t.byAgentPrompt(done.field, done.to)}`;
  const working = isWorking(sessions);
  const send = async (): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      const message = target === null ? t.sendBackPrompt(card.id, `${root}/${card.path}`, note.trim()) + doneSentence : note.trim();
      const body: SendBackRequest = {target: target?.sessionId ?? null, message, session: fields.settings()};
      onSent(await postJson<StartedWork>(`/api/work/${card.id}/send-back`, body));
    } catch (failure) {
      setError(messageOf(failure));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {target === null && <p className="muted">{t.sendBackNewHint}{doneSentence}</p>}
      {target?.liveness === "inactive" && <p className="muted">{t.sendBackResumes}</p>}
      {target?.liveness !== "panel_idle" && !working && fields.view}
      {sessions.some((session) => session.liveness === "panel_idle" && session !== target) && <p className="muted">{t.sendBackCloses}</p>}
      {move !== null && <p className="muted">{t.sendBackMoves(move.from, move.to)}</p>}
      {working && <p className="muted" role="status">{t.sendBackWorking}</p>}
      <button type="button" className="btn btn-primary" disabled={busy || working || note.trim() === ""} onClick={() => void send()}>{busy ? t.working : t.sendBack}</button>
      <ErrorLine error={error} />
    </>
  );
};

export const SendBack = ({firstNote, typed, onType, ...props}: Props) => {
  const {t} = useI18n();
  const {card, cls, sessions} = props;
  const note = typed ?? firstNote;
  const [targetId, setTargetId] = useState(sendBackTarget(cls, card, sessions)?.sessionId ?? "");
  const [sent, setSent] = useState<StartedWork | null>(null);
  const target = sessions.find((session) => session.sessionId === targetId) ?? null;
  useLeaveGuard(sent === null && typed !== null && typed.trim() !== "" ? t.sendBackUnsent : null);
  // In an effect, after the guard above is off: the note is gone by now, so nothing is left to ask about.
  useEffect(() => {
    if (sent !== null && sent.cardError === null) {
      navigate(sessionHref(sent.sessionId));
    }
  }, [sent]);
  if (sent !== null) {
    return <p className="error-line">{t.cardNotMoved(sent.cardError ?? "")} <a href={sessionHref(sent.sessionId)}>{t.openSession}</a></p>;
  }
  return (
    <section className="panel-section">
      <label className="label" htmlFor="review-note">{t.sendBackNote}</label>
      <textarea id="review-note" rows={5} value={note} placeholder={t.sendBackPlaceholder} onChange={(event) => onType(event.target.value)} />
      <label className="label" htmlFor="review-target">{t.sendBackTo}</label>
      <select id="review-target" value={target === null ? "" : targetId} onChange={(event) => setTargetId(event.target.value)}>
        {[...sessions].reverse().map((session) => (
          <option key={session.sessionId} value={session.sessionId}>{[session.title ?? shortId(session.sessionId), session.agent].filter((part) => part !== null).join(" · ")}</option>
        ))}
        <option value="">{t.sendBackNew}</option>
      </select>
      <Send key={targetId} {...props} target={target} note={note} onSent={setSent} />
    </section>
  );
};
