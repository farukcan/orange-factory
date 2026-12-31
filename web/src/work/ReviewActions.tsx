import {useState} from "react";
import type {Card, CardClass} from "../../../shared/cards";
import {closeBlock, type CloseInfo, type Closing} from "../../../shared/closing";
import type {SessionSummary} from "../../../shared/sessions";
import {usePolled} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import type {Dict} from "../i18n/tr";
import {cardHref, navigate} from "../router";
import {isWorking, qaResult} from "./card-work";
import {CloseButton} from "./CloseButton";
import {FileList} from "./FileList";
import {SendBack} from "./SendBack";

/** What the human does with a reviewed worktree: send it back (with the conflicts of a merge, if it stopped on some), merge it or discard it. */

/** `stamp` changes when a turn ended or a dialog closed (`onClose`): what git says is read again, and on a timer: conflicts are also solved outside the panel. */
type Props = {card: Card; cls: CardClass; sessions: SessionSummary[]; root: string; stamp: string; onClose: () => void};

const POLL_MS = 10_000;
const ACTIONS: Closing[] = ["merge", "discard"];

const whyBlocked = (action: Closing, info: CloseInfo, working: boolean, branch: string, t: Dict): string | null => {
  switch (closeBlock(action, info, working)) {
    case "working":
      return t.closeWorking;
    case "other_unfinished":
      return t.closeOtherUnfinished;
    case "other_branch":
      return t.closeOtherBranch(branch);
    case "main_elsewhere":
      return t.closeMainElsewhere(info.mainBranch, info.base);
    case "conflicts":
      return t.closeConflicts;
    case null:
      return null;
  }
};

export const ReviewActions = ({card, cls, sessions, root, stamp, onClose}: Props) => {
  const {t} = useI18n();
  const {data: info, error} = usePolled<CloseInfo>(`/api/work/${card.id}/close?after=${encodeURIComponent(stamp)}`, POLL_MS);
  const conflicts = info?.conflicts ?? [];
  const qa = qaResult(cls, card);
  const note = [...(qa === "failed" ? [t.qaNote] : []), ...(info === null || conflicts.length === 0 ? [] : [t.conflictNote(info.base, conflicts)])].join("\n\n");
  const [typed, setTyped] = useState<string | null>(null);
  // One primary button on the page: with a note to send it is "send back", else the close action.
  const noted = (typed ?? note).trim() !== "";
  const reasons = info === null ? [] : ACTIONS.map((action) => whyBlocked(action, info, isWorking(sessions), `of/${card.id}`, t));
  const done = (files: string[]): void => {
    if (files.length === 0) {
      navigate(cardHref(card.id));
    }
  };
  return (
    <>
      {info !== null && conflicts.length > 0 && (
        <section className="conflict" role="status">
          <FileList title={t.conflictTitle(conflicts.length)} files={conflicts} warning={false} />
          <p>{t.conflictHint(info.base)}</p>
        </section>
      )}
      {qa !== null && <p className={qa === "failed" ? "conflict" : "panel-section"} role="status">{t.qaResult[qa]}</p>}
      <SendBack card={card} cls={cls} sessions={sessions} root={root} firstNote={note} typed={typed} onType={setTyped} />
      <section className="panel-section">
        <p className="label">{t.closeWork}</p>
        <ErrorLine error={error} />
        {info !== null && (
          <>
            {info.unfinished !== null && <p className="conflict">{t.closeUnfinished(info.unfinished)}</p>}
            <div className="row">
              {ACTIONS.map((action, i) => (
                <CloseButton key={action} card={card} cls={cls} sessions={sessions} action={action} finish={info.unfinished === action} primary={!noted && action === (info.unfinished ?? "merge")} disabled={reasons[i] !== null} onDone={done}
                  onToggle={(open) => { if (!open) { onClose(); } }} />
              ))}
            </div>
            {[...new Set(reasons)].map((reason) => reason !== null && <p key={reason} className="muted" role="status">{reason}</p>)}
            <p className="muted">{t.closeHint(info.base)}</p>
          </>
        )}
      </section>
    </>
  );
};
