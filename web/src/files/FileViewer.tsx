import {useEffect, useState} from "react";
import type {FileKind} from "../../../shared/files";
import {useCards} from "../cards/CardsContext";
import {Dialog} from "../components/Dialog";
import {ErrorLine, Loading} from "../components/ui";
import {bytes, dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {useLeaveGuard} from "../router";
import type {Dict} from "../i18n/tr";
import type {EditorReveal} from "./CodeEditor";
import {ConflictNotice} from "./ConflictNotice";
import {FileBody} from "./FileBody";
import {HistoryList} from "./HistoryList";
import {isMarkdown, openingMode, rememberMode, type MarkdownMode} from "./markdown-mode";
import {ModeToggle} from "./preview/ModeToggle";
import {useFileEditor} from "./useFileEditor";

/**
 * One file: text in the editor with save / revert / backups (markdown also rendered, its links
 * opening through `onOpen`, or edited visually), media in a player, anything else described. A `reveal` shows the source
 * with that place selected.
 */

const kindLabel = (kind: FileKind, t: Dict): string =>
  ({text: t.kindText, image: t.kindImage, video: t.kindVideo, audio: t.kindAudio, binary: t.kindBinary})[kind];

type Props = {path: string; reveal: EditorReveal | null; onDirtyChange: (dirty: boolean) => void; onOpen: (path: string) => void};

export const FileViewer = ({path, reveal, onDirtyChange, onOpen}: Props) => {
  const {t} = useI18n();
  const editor = useFileEditor(path);
  const {refresh} = editor;
  const {watchFiles} = useCards();
  useEffect(() => watchFiles((paths) => {
    if (paths === null || paths.includes(path)) {
      refresh();
    }
  }), [watchFiles, path, refresh]);
  const [mode, setMode] = useState<MarkdownMode>(() => isMarkdown(path) && reveal === null ? openingMode(path, "document") : "source");
  const show = (next: MarkdownMode): void => {
    editor.settle();
    rememberMode("document", next);
    setMode(next);
  };
  // A hit in this file shows the source; the editor gets the place only once it is visible and has the visual editor's edits.
  const [revealed, setRevealed] = useState(reveal);
  useEffect(() => {
    if (reveal !== revealed) {
      editor.settle();
      setMode("source");
      setRevealed(reveal);
    }
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [reverting, setReverting] = useState(false);
  useEffect(() => onDirtyChange(editor.dirty), [editor.dirty, onDirtyChange]);
  useLeaveGuard(editor.dirty ? t.unsavedBody(path) : null);
  if (editor.loadError !== null) {
    return <ErrorLine error={editor.loadError} />;
  }
  const view = editor.view;
  if (view === null) {
    return <Loading />;
  }
  const editable = view.kind === "text" && view.version !== null;
  return (
    <div className="file-viewer">
      <div className="file-bar">
        <div>
          <p className="file-path">{view.path}</p>
          <p className="mono-id">{kindLabel(view.kind, t)} · {bytes(view.bytes)} · {dateTime(view.modifiedAt, t.locale)}</p>
        </div>
        <div className="row">
          {editable && isMarkdown(view.path) && <ModeToggle path={view.path} mode={mode} onChange={show} />}
          <a className="btn" href={view.url} target="_blank" rel="noreferrer">{t.open}</a>
          {editable && (
            <>
              <button type="button" className={historyOpen ? "btn btn-ink" : "btn"} onClick={() => setHistoryOpen(!historyOpen)}>{t.backups}</button>
              <button type="button" className="btn" disabled={!editor.dirty || editor.busy} onClick={() => setReverting(true)}>{t.revert}</button>
              <button type="button" className="btn btn-primary" disabled={!editor.dirty || editor.busy} onClick={() => void editor.run({kind: "save"})}>
                {editor.busy ? t.saving : t.save}
              </button>
            </>
          )}
        </div>
      </div>
      <ConflictNotice editor={editor} />
      <ErrorLine error={editor.actionError} />
      {editor.notice !== null && <p className="notice">{editor.notice}</p>}
      <FileBody editor={editor} mode={mode} reveal={revealed} onOpen={onOpen} />
      {reverting && (
        <Dialog title={t.revertTitle} confirmLabel={t.revertConfirm} destructive onConfirm={async () => editor.revert()} onClose={() => setReverting(false)}>
          <p>{t.revertBody(view.path)}</p>
        </Dialog>
      )}
      {historyOpen && editable && <HistoryList path={view.path} historyKey={editor.historyKey} onRestore={(id) => editor.run({kind: "restore", backupId: id})} />}
    </div>
  );
};
