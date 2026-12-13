import {useState} from "react";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import type {FileEditor} from "./useFileEditor";

/** The last save or restore was refused: the file changed on disk. Reloading drops the edits, so that asks first. */
export const ConflictNotice = ({editor}: {editor: FileEditor}) => {
  const {t} = useI18n();
  const [reloading, setReloading] = useState(false);
  if (editor.conflict === null) {
    return null;
  }
  return (
    <div className="conflict">
      <p>{t.changedOnDisk}</p>
      <div className="row">
        <button type="button" className="btn btn-ink" onClick={() => setReloading(true)}>{t.reloadFromDisk}</button>
        <button type="button" className="btn" onClick={editor.dismissConflict}>{t.close}</button>
      </div>
      {reloading && (
        <Dialog title={t.reloadFromDisk} confirmLabel={t.reloadConfirm} destructive onConfirm={async () => editor.reload()}
          onClose={() => setReloading(false)}>
          <p>{t.reloadBody}</p>
        </Dialog>
      )}
    </div>
  );
};
