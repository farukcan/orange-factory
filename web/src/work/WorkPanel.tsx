import {useState} from "react";
import type {Card, CardClass} from "../../../shared/cards";
import type {Closing} from "../../../shared/closing";
import type {StartedWork, WorkInfo} from "../../../shared/work";
import {messageOf, postJson, usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {Chip, ErrorLine} from "../components/ui";
import {shortId} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, reviewHref, sessionHref} from "../router";
import {useSessions} from "../session/SessionsContext";
import {cardMove, isWorking, outsideFlow, workSessions} from "./card-work";
import {CloseButton} from "./CloseButton";
import {FolderPath} from "./FolderPath";
import {StartWorkDialog} from "./StartWorkDialog";
import {TurnBadge} from "./TurnBadge";

/**
 * Beside a card: start work on it, its worktree (folder, branch, where it came from) and the
 * sessions that ran there, handing the work to review when the class's `work` map has that move, and
 * finishing a merge or discard that was cut off.
 */

const POLL_MS = 10_000;

export const WorkPanel = ({card, cls}: {card: Card; cls: CardClass}) => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const info = usePolled<WorkInfo>(`/api/work/${card.id}`, POLL_MS);
  const [open, setOpen] = useState(false);
  const [unmoved, setUnmoved] = useState<StartedWork | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Stays while its dialog is open: a merge that could not land is no longer unfinished, and the dialog says why.
  const [finishing, setFinishing] = useState<Closing | null>(null);
  const unfinished = finishing ?? info.data?.unfinished ?? null;
  const sessions = workSessions(useSessions().sessions.data ?? [], card.id);
  const review = cardMove(cls, card, "review");
  const outside = outsideFlow(cls, card);
  const started = (result: StartedWork): void => {
    if (result.cardError === null) {
      return navigate(sessionHref(result.sessionId));
    }
    setUnmoved(result);
    info.reload();
  };
  const toReview = (): void => {
    postJson(`/api/work/${card.id}/review`, {}).then(() => { setError(null); return refresh(); }, (failure: unknown) => setError(messageOf(failure)));
  };
  return (
    <section className="panel-section">
      <p className="label">{t.work}</p>
      <div className="row">
        <button type="button" className="btn btn-primary" disabled={info.data === null} onClick={() => setOpen(true)}>{t.startWork}</button>
        {info.data?.open === true && <a className="btn" href={reviewHref(card.id)} title={t.reviewTitle}>{t.review}</a>}
        {review !== null && !isWorking(sessions) && (
          <button type="button" className="btn" title={t.toReviewTitle(review.from, review.to)} onClick={toReview}>{t.toReview}</button>
        )}
      </div>
      <ErrorLine error={error ?? info.error} />
      {unmoved !== null && (
        <p className="error-line">{t.cardNotMoved(unmoved.cardError ?? "")} <a href={sessionHref(unmoved.sessionId)}>{t.openSession}</a></p>
      )}
      {unfinished !== null && (
        <div className="conflict">
          <p>{t.closeUnfinished(unfinished)}</p>
          <div className="row">
            <CloseButton card={card} cls={cls} sessions={sessions} action={unfinished} finish disabled={isWorking(sessions)}
              onDone={(conflicts) => { if (conflicts.length > 0) { navigate(reviewHref(card.id)); } }} onToggle={(shown) => { setFinishing(shown ? unfinished : null); if (!shown) { info.reload(); } }} />
          </div>
          {isWorking(sessions) && <p role="status">{t.closeWorking}</p>}
        </div>
      )}
      {info.data?.open === true && (
        <>
          <p className="mono-id">{info.data.branch} → {info.data.base ?? "—"}</p>
          <FolderPath cardId={card.id} path={info.data.path} exists />
          {outside !== null && <p className="muted">{t.outsideFlow(outside)}</p>}
        </>
      )}
      {sessions.map((session) => (
        <div key={session.sessionId} className="work-session">
          <a href={sessionHref(session.sessionId)}>{session.title ?? shortId(session.sessionId)}</a>
          <span className="row">
            {session.agent !== null && <span className="badge">{session.agent}</span>}
            {session.turn === null ? <Chip tone={session.liveness === "panel_running" ? "live" : "neutral"}>{t.liveness[session.liveness]}</Chip>
              : <TurnBadge turn={session.turn} short={false} />}
          </span>
        </div>
      ))}
      {open && info.data !== null && (
        <StartWorkDialog card={card} cls={cls} info={info.data} lastAgent={sessions.at(-1)?.agent ?? null} onStarted={started} onClose={() => setOpen(false)} />
      )}
    </section>
  );
};
