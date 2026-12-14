import {useState} from "react";
import type {Card} from "../../../shared/cards";
import type {DecisionNotice} from "../../../shared/decisions";
import {messageOf, postJson} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {useNotices} from "./NoticesContext";

/** The human's objection to an active meeting decision: a note the meeting's moderator gets. */
export const ContestButton = ({card}: {card: Card}) => {
  const {t} = useI18n();
  const {add} = useNotices();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!open) {
    return <button type="button" className="btn" onClick={() => setOpen(true)}>{t.contest}</button>;
  }
  const send = (): void => {
    setBusy(true);
    postJson<DecisionNotice>("/api/decisions/contest", {id: card.id, note: note.trim()}).then(
      (notice) => add({cardId: card.id, notice}),
      (failure: unknown) => { setError(messageOf(failure)); setBusy(false); });
  };
  return (
    <span className="contest">
      <input type="text" aria-label={t.contestNote} placeholder={t.contestNote} value={note} onChange={(event) => setNote(event.target.value)} />
      <button type="button" className="btn btn-primary" disabled={busy || note.trim() === ""} onClick={send}>{t.sendContest}</button>
      <ErrorLine error={error} />
    </span>
  );
};
