import {Trash2} from "lucide-react";
import {useState} from "react";
import {slugify, type Card, type CardRef} from "../../../shared/cards";
import type {DeleteFileResult} from "../../../shared/files";
import {ApiError, messageOf, postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {ErrorLine} from "../components/ui";
import type {FileEditor} from "../files/useFileEditor";
import {useI18n} from "../i18n/context";
import {useCards} from "./CardsContext";
import type {DeletedCard} from "./CardDetail";

/** Renaming the file to match the title (id kept), and deleting with a backup to undo. Both act on the saved file. */

type Props = {card: Card; editor: FileEditor; onDeleted: (deleted: DeletedCard) => void};

export const CardActions = ({card, editor, onDeleted}: Props) => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const version = editor.view?.version ?? null;
  const ready = version !== null && !editor.dirty && !editor.busy;
  const wanted = card.title === null ? "" : slugify(card.title);
  const conflictAware = (failure: unknown): Error =>
    (failure instanceof ApiError && failure.status === 409 ? new Error(t.changedSinceOpened) : new Error(messageOf(failure)));
  const rename = (): void => {
    setError(null);
    postJson<CardRef>("/api/cards/rename", {path: card.path, baseVersion: version}).then(refresh)
      .catch((failure: unknown) => setError(conflictAware(failure).message));
  };
  const remove = async (): Promise<void> => {
    const result = await postJson<DeleteFileResult>("/api/files/delete", {path: card.path, baseVersion: version}).catch((failure: unknown) => {
      throw conflictAware(failure);
    });
    onDeleted({path: card.path, backupId: result.backupId});
    await refresh();
  };
  return (
    <section className="panel-section">
      <ErrorLine error={error} />
      {wanted !== card.slug && (
        <button type="button" className="btn" disabled={!ready} title={editor.dirty ? t.saveFirst : `${card.id}-${wanted}.md`} onClick={rename}>
          {t.renameToTitle}
        </button>
      )}
      <button type="button" className="btn" disabled={!ready} title={editor.dirty ? t.saveFirst : undefined} onClick={() => setDeleting(true)}>
        <Trash2 size={14} aria-hidden="true" />{t.deleteCard}
      </button>
      {deleting && (
        <Dialog title={t.deleteCard} confirmLabel={t.deleteConfirm} destructive onConfirm={remove} onClose={() => setDeleting(false)}>
          <p>{t.deleteBody(card.path)}</p>
        </Dialog>
      )}
    </section>
  );
};
