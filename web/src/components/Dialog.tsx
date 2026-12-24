import {useState, type ReactNode} from "react";
import {messageOf} from "../api";
import {useI18n} from "../i18n/context";
import {ModalFrame} from "./ModalFrame";
import {ErrorLine} from "./ui";

/**
 * Modal with a title, body and a confirm action. `onConfirm` may fail: the error stays in the
 * dialog and the dialog stays open, so nothing destructive is reported as done when it was not.
 * `blocked` disables the confirm alone; `other` is a second action, which closes the dialog itself.
 */

type Props = {
  title: string;
  confirmLabel: string;
  destructive: boolean;
  blocked?: boolean;
  other?: {label: string; onClick: () => void};
  children: ReactNode;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

export const Dialog = ({title, confirmLabel, destructive, blocked, other, children, onConfirm, onClose}: Props) => {
  const {t} = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = (): void => {
    setBusy(true);
    setError(null);
    onConfirm().then(onClose, (failure: unknown) => {
      setError(messageOf(failure));
      setBusy(false);
    });
  };
  return (
    <ModalFrame label={title} locked={busy} onClose={onClose}>
      <p className="dialog-head">{title}</p>
      <div className="dialog-body">
        {children}
        <ErrorLine error={error} />
      </div>
      <div className="dialog-actions">
        <button type="button" className="btn" onClick={onClose} disabled={busy}>{t.cancel}</button>
        {other !== undefined && <button type="button" className="btn" onClick={other.onClick} disabled={busy}>{other.label}</button>}
        <button type="button" className={destructive ? "btn btn-ink" : "btn btn-primary"} onClick={confirm} disabled={busy || blocked === true}>
          {busy ? t.working : confirmLabel}
        </button>
      </div>
    </ModalFrame>
  );
};
