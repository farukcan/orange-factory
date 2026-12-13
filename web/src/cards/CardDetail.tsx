import {useEffect, useState} from "react";
import type {Card, CardClass, CardIndex} from "../../../shared/cards";
import {Dialog} from "../components/Dialog";
import {ErrorLine, Loading} from "../components/ui";
import {ConflictNotice} from "../files/ConflictNotice";
import {FileBody} from "../files/FileBody";
import {useFileEditor} from "../files/useFileEditor";
import {dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {cardsHref, useLeaveGuard} from "../router";
import {CardActions} from "./CardActions";
import {CardForm} from "./CardForm";
import {CardLinks} from "./CardLinks";

/**
 * A card: the "Form" tab (fields from the schema, body in an editor or rendered) and the "Raw" tab
 * (the whole file), one edit buffer under both, saved like any file (version-checked, backed up).
 * Beside it: validation errors, links and backlinks, rename and delete.
 */

export type DeletedCard = {path: string; backupId: string};

type Props = {
  card: Card;
  cls: CardClass;
  index: CardIndex;
  movedAway: boolean; // the file is no longer at card.path on disk (kept open for pending edits)
  onDirtyChange: (dirty: boolean) => void;
  onDeleted: (deleted: DeletedCard) => void;
};

export const CardDetail = ({card, cls, index, movedAway, onDirtyChange, onDeleted}: Props) => {
  const {t} = useI18n();
  const editor = useFileEditor(card.path);
  const [tab, setTab] = useState<"form" | "raw">(cls.schema === null ? "raw" : "form");
  const [reverting, setReverting] = useState(false);
  useLeaveGuard(editor.dirty ? t.unsavedBody(card.path) : null);
  useEffect(() => onDirtyChange(editor.dirty), [editor.dirty, onDirtyChange]);
  // Someone else wrote it (an agent, the kanban) and nothing is pending here: show their version.
  const newerOnDisk = editor.view !== null && card.modifiedAt > editor.view.modifiedAt;
  useEffect(() => {
    if (newerOnDisk && !editor.dirty && !editor.busy) {
      editor.reload();
    }
  }, [newerOnDisk, editor.dirty, editor.busy, editor.reload]);
  if (editor.loadError !== null) {
    return <ErrorLine error={editor.loadError} />;
  }
  if (editor.view === null) {
    return <Loading />;
  }
  return (
    <div className="file-viewer">
      <div className="file-bar">
        <div>
          <p className="file-path"><span className="mono-id">{card.id}</span> {card.title ?? card.slug}</p>
          <p className="mono-id">
            <a href={cardsHref(cls.path, null)}>{cls.settings?.title ?? cls.path}</a> · {card.path} · {dateTime(editor.view.modifiedAt, t.locale)}
          </p>
        </div>
        <div className="row">
          <span className="mode-toggle" role="group" aria-label={t.viewLabel}>
            <button type="button" className={tab === "form" ? "btn btn-ink" : "btn"} aria-pressed={tab === "form"} disabled={cls.schema === null}
              onClick={() => setTab("form")}>{t.tabForm}</button>
            <button type="button" className={tab === "raw" ? "btn btn-ink" : "btn"} aria-pressed={tab === "raw"} onClick={() => setTab("raw")}>{t.tabRaw}</button>
          </span>
          <button type="button" className="btn" disabled={!editor.dirty || editor.busy} onClick={() => setReverting(true)}>{t.revert}</button>
          <button type="button" className="btn btn-primary" disabled={!editor.dirty || editor.busy} onClick={() => void editor.run({kind: "save"})}>
            {editor.busy ? t.saving : t.save}
          </button>
        </div>
      </div>
      {movedAway && <p className="conflict">{t.cardMovedOnDisk(card.path)}</p>}
      <ConflictNotice editor={editor} />
      <ErrorLine error={editor.actionError} />
      {editor.notice !== null && <p className="notice">{editor.notice}</p>}
      <div className="card-detail">
        <div className="card-main">
          {tab === "form" && cls.schema !== null ? <CardForm editor={editor} cls={cls} schema={cls.schema} index={index} />
            : <FileBody editor={editor} preview={false} onOpen={() => undefined /* the raw tab never previews */} />}
        </div>
        <aside className="card-side">
          {card.errors.length > 0 && (
            <section className="panel-section bad-box">
              <p className="label">{t.validation}</p>
              <ul className="error-list">{card.errors.map((error) => <li key={error}>{error}</li>)}</ul>
            </section>
          )}
          <CardLinks card={card} index={index} />
          <CardActions card={card} editor={editor} onDeleted={onDeleted} />
        </aside>
      </div>
      {reverting && (
        <Dialog title={t.revertTitle} confirmLabel={t.revertConfirm} destructive onConfirm={async () => editor.revert()} onClose={() => setReverting(false)}>
          <p>{t.revertBody(card.path)}</p>
        </Dialog>
      )}
    </div>
  );
};
