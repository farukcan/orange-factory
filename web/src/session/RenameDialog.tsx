import {useState} from "react";
import {postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";

/** Renames a session the way `/rename` does: a custom-title line Claude Code itself reads. */

type Props = {sessionId: string; title: string; onDone: () => void; onClose: () => void};

export const RenameDialog = ({sessionId, title, onDone, onClose}: Props) => {
  const {t} = useI18n();
  const [value, setValue] = useState(title);
  const rename = async (): Promise<void> => {
    await postJson<{renamed: boolean}>(`/api/sessions/${sessionId}/rename`, {title: value.trim()});
    onDone();
  };
  return (
    <Dialog title={t.renameSession} confirmLabel={t.rename} destructive={false} onConfirm={rename} onClose={onClose}>
      <label className="label" htmlFor="rename-title">{t.sessionName}</label>
      <input id="rename-title" type="text" maxLength={200} value={value} onChange={(event) => setValue(event.target.value)} />
    </Dialog>
  );
};
