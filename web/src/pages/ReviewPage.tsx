import {useState} from "react";
import type {WorkInfo} from "../../../shared/work";
import {usePolled} from "../api";
import {CardBody} from "../cards/CardBody";
import {useCards} from "../cards/CardsContext";
import {Empty, ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import {cardHref} from "../router";
import {useSessions} from "../session/SessionsContext";
import {isWorking, workSessions} from "../work/card-work";
import {ReviewActions} from "../work/ReviewActions";
import {ReviewDiff} from "../work/ReviewDiff";

/** A card's work under review: its criteria, the note box, merge and discard on the left, everything its worktree changed on the right. */

export const ReviewPage = ({id}: {id: string}) => {
  const {t} = useI18n();
  const {index} = useCards();
  const all = useSessions().sessions;
  const info = usePolled<WorkInfo>(`/api/work/${encodeURIComponent(id)}`, 0);
  const [closed, setClosed] = useState(0);
  const card = index?.cards.find((candidate) => candidate.id === id);
  const cls = index?.classes.find((candidate) => candidate.path === card?.classPath);
  if (index === null || info.data === null || all.data === null) {
    const error = info.error ?? all.error;
    return error === null ? <Loading /> : <ErrorLine error={error} />;
  }
  if (card === undefined || cls === undefined) {
    return <Empty text={t.cardMissing(id)} />;
  }
  const sessions = workSessions(all.data, id);
  const working = isWorking(sessions);
  const stamp = `${closed} ${working ? "working" : sessions.map((session) => session.lastActivityAt).sort().at(-1) ?? ""}`;
  const {open, path, branch, base, root} = info.data;
  return (
    <>
      <div className="file-bar">
        <div>
          <p className="file-path"><span className="mono-id">{card.id}</span> {card.title ?? card.slug}</p>
          <p className="mono-id">{branch} → {base ?? "—"}</p>
        </div>
        <a className="btn" href={cardHref(id)}>{t.backToCard}</a>
      </div>
      {!open ? <Empty text={t.reviewNoWorktree(id)} /> : (
        <div className="review">
          <div className="review-side">
            <section className="panel-section review-criteria">
              <p className="label">{t.reviewCriteria}</p>
              <CardBody card={card} />
            </section>
            <ReviewActions card={card} cls={cls} sessions={sessions} root={root} stamp={stamp} onClose={() => setClosed(closed + 1)} />
          </div>
          <ReviewDiff cardId={id} folder={path} classes={index.classes} working={working} stamp={stamp} />
        </div>
      )}
    </>
  );
};
