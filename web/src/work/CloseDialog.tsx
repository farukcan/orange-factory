import {useState} from "react";
import type {Card, CardClass} from "../../../shared/cards";
import type {CloseInfo, Closing, DiscardResult, MergeResult} from "../../../shared/closing";
import type {SessionSummary} from "../../../shared/sessions";
import {getJson, postJson} from "../api";
import {CopyButton} from "../components/CopyButton";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import {cardMove, qaResult} from "./card-work";
import {FileList} from "./FileList";

/** Asks before a merge or a discard, with what it commits, what it loses for good and what becomes of the card. */

export type CloseTarget = {card: Card; cls: CardClass; sessions: SessionSummary[]; action: Closing};

/** `onDone`: the files a merge stopped on; empty once the work is merged or discarded. */
type Props = CloseTarget & {first: CloseInfo; onDone: (conflicts: string[]) => void; onClose: () => void};

/** The card's title and id, and the branch's own commits: a start the human edits. */
const firstMessage = (card: Card, commits: string[]): string =>
  [`${card.title ?? card.slug} (${card.id})`, ...(commits.length === 0 ? [] : ["", ...commits.map((subject) => `- ${subject}`)])].join("\n");

/** "Discard" is English in every language: a Turkish uppercase would print "DİSCARD". */
export const CloseLabel = ({action, finish}: {action: Closing; finish: boolean}) => {
  const {t} = useI18n();
  return <span lang={action === "discard" ? "en" : undefined}>{finish ? t.closeFinish(action) : t.closing[action]}</span>;
};

const DiscardText = ({card, info}: {card: Card; info: CloseInfo}) => {
  const {t} = useI18n();
  const command = `git branch restored/${card.id} ${info.discardRef}`;
  return (
    <>
      <p>{info.secured ? t.discardSecured : t.discardEffect}</p>
      <div className="row"><code className="work-path">{command}</code><CopyButton text={command} className="btn btn-small" /></div>
    </>
  );
};

const MergeText = ({info, message, onMessage}: {info: CloseInfo; message: string; onMessage: (message: string) => void}) => {
  const {t} = useI18n();
  if (info.secured) {
    return <p>{t.mergeSecured(info.base)}</p>;
  }
  return (
    <>
      <p>{info.hasChanges ? t.mergeEffect(info.base) : t.mergeNothing}</p>
      <label className="label" htmlFor="merge-message">{t.mergeMessage}</label>
      <textarea id="merge-message" rows={6} value={message} onChange={(event) => onMessage(event.target.value)} />
      <FileList title={t.mergeInTheWay} files={info.inTheWay} warning />
    </>
  );
};

export const CloseDialog = ({card, cls, sessions, action, first, onDone, onClose}: Props) => {
  const {t} = useI18n();
  const [info, setInfo] = useState(first);
  const [message, setMessage] = useState(firstMessage(card, first.commits));
  const url = `/api/work/${card.id}`;
  const move = cardMove(cls, card, action);
  // A merge cut off half way was confirmed when it began.
  const failedQa = action === "merge" && info.unfinished !== "merge" && qaResult(cls, card) === "failed";
  const run = async (): Promise<void> => {
    try {
      onDone(action === "merge" ? (await postJson<MergeResult>(`${url}/merge`, {message: message.trim()})).conflicts
        : (await postJson<DiscardResult>(`${url}/discard`, {}), []));
    } catch (error) {
      // It may have come part of the way: the dialog then says what is left.
      setInfo(await getJson<CloseInfo>(`${url}/close`));
      throw error;
    }
  };
  return (
    <Dialog title={action === "merge" ? t.mergeTitle(`of/${card.id}`, info.base) : t.discardTitle(`of/${card.id}`)}
      titleAsWritten confirmLabel={failedQa ? t.mergeAnyway : <CloseLabel action={action} finish={info.unfinished === action} />}
      destructive={action === "discard"} onConfirm={run} onClose={onClose}>
      {failedQa && <p className="conflict" role="alert">{t.qaMergeWarning}</p>}
      {action === "merge" ? <MergeText info={info} message={message} onMessage={setMessage} /> : <DiscardText card={card} info={info} />}
      {!info.secured && <FileList title={t.closeUncommitted(info.uncommitted.length)} files={info.uncommitted} warning={false} />}
      <FileList title={t.closeIgnored(info.ignored.length)} files={info.ignored} warning />
      {sessions.some((session) => session.liveness === "panel_idle") && <p className="muted">{t.closeStopsSession}</p>}
      {move !== null ? <p className="muted">{t.closeCardMoves(move.from, move.to)}</p> : !info.secured && <p className="muted">{t.closeCardStays}</p>}
    </Dialog>
  );
};
