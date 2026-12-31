import {TriangleAlert} from "lucide-react";
import {useState} from "react";
import type {Card, CardClass} from "../../../shared/cards";
import type {Closing} from "../../../shared/closing";
import type {StartedWork, WorkInfo} from "../../../shared/work";
import {messageOf, postJson, usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {navigate, reviewHref, sessionHref} from "../router";
import {useSessions} from "../session/SessionsContext";
import {cardMove, isFinished, isWorking, leftOpen, outsideFlow, workSessions} from "./card-work";
import {CloseButton} from "./CloseButton";
import {FolderPath} from "./FolderPath";
import {SessionLine} from "./SessionLine";
import {StartWorkDialog} from "./StartWorkDialog";

/**
 * Beside a card: start work on it, its worktree (folder, branch, where it came from) and the
 * sessions that ran there, handing the work to review when the class's `work` map has that move, and
 * finishing a merge or discard that was cut off.
 *
 * One orange button on the card page (KNW-004): unsaved edits (Save) first, then finishing, then Start.
 * On a card of a class with a role the human's part (RolePanel) leads, so none of these is primary.
 */

const POLL_MS = 10_000;

export const WorkPanel = ({card, cls, dirty}: {card: Card; cls: CardClass; dirty: boolean}) => {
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
  const forgotten = leftOpen(cls, card, info.data?.open === true);
  const outside = forgotten ? null : outsideFlow(cls, card);
  const mayLead = !dirty && (cls.settings?.role ?? null) === null;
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
        <button type="button" className={mayLead && unfinished === null && !isFinished(cls, card) ? "btn btn-primary" : "btn"} disabled={info.data === null} onClick={() => setOpen(true)}>{t.startWork}</button>
        {info.data?.open === true && <a className="btn" href={reviewHref(card.id)} title={t.reviewTitle}>{t.review}</a>}
        {review !== null && !isWorking(sessions) && (
          <button type="button" className="btn" title={t.toReviewTitle(review.from, review.to)} onClick={toReview}>{t.toReview}</button>
        )}
      </div>
      <ErrorLine error={error ?? info.error} />
      {forgotten && (
        <p className="work-warning"><TriangleAlert size={12} aria-hidden="true" /> {t.leftOpenHint} <a href={reviewHref(card.id)}>{t.review}</a></p>
      )}
      {unmoved !== null && (
        <p className="error-line">{t.cardNotMoved(unmoved.cardError ?? "")} <a href={sessionHref(unmoved.sessionId)}>{t.openSession}</a></p>
      )}
      {unfinished !== null && (
        <div className="conflict">
          <p>{t.closeUnfinished(unfinished)}</p>
          <div className="row">
            <CloseButton card={card} cls={cls} sessions={sessions} action={unfinished} finish primary={mayLead} disabled={isWorking(sessions)}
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
      {sessions.map((session) => <SessionLine key={session.sessionId} session={session}>{null}</SessionLine>)}
      {open && info.data !== null && (
        <StartWorkDialog card={card} cls={cls} info={info.data} lastAgent={sessions.at(-1)?.agent ?? null} onStarted={started} onClose={() => setOpen(false)} />
      )}
    </section>
  );
};
