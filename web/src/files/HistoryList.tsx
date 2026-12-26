import {useState} from "react";
import type {BackupEntry} from "../../../shared/files";
import {eolOf} from "../../../shared/markdown";
import {getJson, messageOf, usePolled} from "../api";
import {Dialog} from "../components/Dialog";
import {ErrorLine, Loading} from "../components/ui";
import {bytes, dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {LazyEditor} from "./LazyEditor";

/** The backups panel saves left of a file: look at one read-only, or go back to it. */

type Props = {path: string; historyKey: number; onRestore: (backupId: string) => Promise<void>};

const ignore = (): void => undefined;

export const HistoryList = ({path, historyKey, onRestore}: Props) => {
  const {t} = useI18n();
  const history = usePolled<BackupEntry[]>(`/api/files/history?path=${encodeURIComponent(path)}&v=${historyKey}`, 0);
  const [preview, setPreview] = useState<{id: string; text: string} | null>(null);
  const [restoring, setRestoring] = useState<BackupEntry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const show = (id: string): void => {
    setError(null);
    getJson<{text: string}>(`/api/files/backup?path=${encodeURIComponent(path)}&id=${encodeURIComponent(id)}`)
      .then(({text}) => setPreview({id, text}), (failure: unknown) => setError(messageOf(failure)));
  };
  const list = history.data ?? [];
  return (
    <div className="file-history">
      <ErrorLine error={history.error ?? error} />
      {history.data === null ? <Loading /> : list.length === 0 ? <p className="muted">{t.noBackups}</p> : (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>{t.backupCol}</th><th className="num">{t.sizeCol}</th><th /></tr></thead>
            <tbody>
              {list.map((entry) => (
                <tr key={entry.id} className={preview?.id === entry.id ? "chosen-row" : ""}>
                  <td>{dateTime(entry.savedAt, t.locale)}<p className="mono-id">{entry.id}</p></td>
                  <td className="num">{bytes(entry.bytes)}</td>
                  <td className="num">
                    <button type="button" className="btn" onClick={() => show(entry.id)}>{t.show}</button>
                    <button type="button" className="btn" onClick={() => setRestoring(entry)}>{t.restoreThis}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {preview !== null && (
        <div className="history-preview">
          <div className="spread">
            <p className="label">{t.backupReadOnly(preview.id)}</p>
            <button type="button" className="btn" onClick={() => setPreview(null)}>{t.close}</button>
          </div>
          <div className="editor-box short">
            <LazyEditor key={preview.id} path={path} initial={preview.text} eol={eolOf(preview.text)} readOnly grows={false} reveal={null} onChange={ignore} onSave={ignore} />
          </div>
        </div>
      )}
      {restoring !== null && (
        <Dialog title={t.restoreTitle} confirmLabel={t.restoreThis} destructive onConfirm={() => onRestore(restoring.id)} onClose={() => setRestoring(null)}>
          <p>{t.restoreBody(path, dateTime(restoring.savedAt, t.locale))}</p>
        </Dialog>
      )}
    </div>
  );
};
