import {useEffect, useState} from "react";
import type {Card, CardClass, CardIndex} from "../../../shared/cards";
import {ErrorLine, Loading} from "../components/ui";
import {ConflictNotice} from "../files/ConflictNotice";
import {FileBody} from "../files/FileBody";
import {FormRawControls, type EditTab} from "../files/FormRawControls";
import {HistoryList} from "../files/HistoryList";
import {useFileEditor} from "../files/useFileEditor";
import {dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {cardsHref, useLeaveGuard} from "../router";
import {Mentions} from "../work/Mentions";
import {WorkPanel} from "../work/WorkPanel";
import {CardActions} from "./CardActions";
import {CardForm} from "./CardForm";
import {CardLinks} from "./CardLinks";

/**
 * A card: the "Form" tab (fields from the schema, body in an editor or rendered) and the "Raw" tab
 * (the whole file), one edit buffer under both, saved like any file (version-checked, backed up).
 * Beside it: validation errors, the work on it, links and backlinks, rename and delete; below it, on demand, its backups.
 */

export type DeletedCard = {path: string; backupId: string};

const choicesFor = (field: string, cls: CardClass, index: CardIndex): Card[] | null => {
  const target = cls.settings?.relations[field];
  return target === undefined ? null : index.cards.filter((card) => card.classPath === target);
};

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
  const [tab, setTab] = useState<EditTab>(cls.schema === null ? "raw" : "form");
  const [historyOpen, setHistoryOpen] = useState(false);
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
          <button type="button" className={historyOpen ? "btn btn-ink" : "btn"} aria-pressed={historyOpen} onClick={() => setHistoryOpen(!historyOpen)}>{t.backups}</button>
          <FormRawControls editor={editor} path={card.path} tab={tab} formDisabled={cls.schema === null} onTab={setTab} />
        </div>
      </div>
      {movedAway && <p className="conflict">{t.cardMovedOnDisk(card.path)}</p>}
      <ConflictNotice editor={editor} />
      <ErrorLine error={editor.actionError} />
      {editor.notice !== null && <p className="notice">{editor.notice}</p>}
      <div className="card-detail">
        <div className="card-main">
          {tab === "form" && cls.schema !== null ? <CardForm editor={editor} schema={cls.schema} choicesFor={(name) => choicesFor(name, cls, index)} />
            : <FileBody editor={editor} preview={false} reveal={null} onOpen={() => undefined /* the raw tab never previews */} />}
        </div>
        <aside className="card-side">
          {card.errors.length > 0 && (
            <section className="panel-section bad-box">
              <p className="label">{t.validation}</p>
              <ul className="error-list">{card.errors.map((error) => <li key={error}>{error}</li>)}</ul>
            </section>
          )}
          <WorkPanel card={card} cls={cls} />
          <Mentions key={card.id} card={card} />
          <CardLinks card={card} index={index} />
          <CardActions card={card} editor={editor} onDeleted={onDeleted} />
        </aside>
      </div>
      {historyOpen && <HistoryList path={card.path} historyKey={editor.historyKey} onRestore={(id) => editor.run({kind: "restore", backupId: id})} />}
    </div>
  );
};
