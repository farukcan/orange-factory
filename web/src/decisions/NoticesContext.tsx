import {createContext, useContext, useState, type ReactNode} from "react";
import type {DecisionNotice} from "../../../shared/decisions";
import {messageOf, postJson} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {navigate, sessionHref} from "../router";
import {StartDialog} from "../session/StartDialog";

/**
 * What happened to the decisions made in this tab: the card leaves the pending list at once, so the
 * outcome lives here, shown on the Decisions page and the overview until dismissed. A closed session's
 * offer: resume it in the panel with the decision as its prompt (the inbox copy is taken back once it runs).
 */

type Entry = {cardId: string; notice: DecisionNotice};
type Notices = {entries: Entry[]; add: (entry: Entry) => void; dismiss: (cardId: string) => void};

const NoticesContext = createContext<Notices | null>(null);

export const NoticesProvider = ({children}: {children: ReactNode}) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const dismiss = (cardId: string): void => setEntries((list) => list.filter((entry) => entry.cardId !== cardId));
  const add = (entry: Entry): void => setEntries((list) => [entry, ...list.filter((item) => item.cardId !== entry.cardId)]);
  return <NoticesContext.Provider value={{entries, add, dismiss}}>{children}</NoticesContext.Provider>;
};

export const useNotices = (): Notices => {
  const value = useContext(NoticesContext);
  if (value === null) {
    throw new Error("useNotices needs a NoticesProvider above it");
  }
  return value;
};

const NoticeRow = ({entry}: {entry: Entry}) => {
  const {t} = useI18n();
  const {dismiss} = useNotices();
  const [resuming, setResuming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {notice, cardId} = entry;
  const text = notice.kind === "sent" ? t.noticeSent(cardId) : notice.kind === "none" ? t.noticeNone(cardId) : t.noticeWaiting(cardId);
  return (
    <div className="notice spread">
      <span>{text}</span>
      <span className="row">
        {notice.kind === "waiting" && <button type="button" className="btn btn-primary" onClick={() => setResuming(true)}>{t.resumeWithDecision}</button>}
        <button type="button" className="btn" onClick={() => dismiss(cardId)}>{t.dismiss}</button>
      </span>
      <ErrorLine error={error} />
      {resuming && notice.kind === "waiting" && (
        <StartDialog title={t.resumeWithDecision} resumeId={notice.sessionId} account={{kind: "own"}} initialPrompt={notice.text} initialFiles={[]}
          onClose={() => setResuming(false)}
          onStarted={(sessionId) => {
            // Taken back from the inbox once the panel runs the session, so its hook cannot deliver it a second time.
            postJson(`/api/sessions/${notice.sessionId}/queue/${notice.messageId}/cancel`, {})
              .then(() => { dismiss(cardId); navigate(sessionHref(sessionId)); }, (failure: unknown) => setError(messageOf(failure)));
          }} />
      )}
    </div>
  );
};

export const NoticeList = () => {
  const {entries} = useNotices();
  return <>{entries.map((entry) => <NoticeRow key={entry.cardId} entry={entry} />)}</>;
};
