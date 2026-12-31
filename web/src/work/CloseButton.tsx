import {useState} from "react";
import type {CloseInfo} from "../../../shared/closing";
import {getJson, messageOf} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {CloseDialog, CloseLabel, type CloseTarget} from "./CloseDialog";

/** Opens the merge or discard dialog on what git says at that moment. `onToggle(false)`: the dialog is gone, whatever it did; read git again. */

type Props = CloseTarget & {finish: boolean; primary: boolean; disabled: boolean; onDone: (conflicts: string[]) => void; onToggle: (open: boolean) => void};

export const CloseButton = ({finish, primary, disabled, onDone, onToggle, ...target}: Props) => {
  const {t} = useI18n();
  const {card, action} = target;
  const [info, setInfo] = useState<CloseInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const open = (): void => {
    getJson<CloseInfo>(`/api/work/${card.id}/close`).then((read) => { setError(null); setInfo(read); onToggle(true); }, (failure: unknown) => setError(messageOf(failure)));
  };
  return (
    <>
      <button type="button" className={primary ? "btn btn-primary" : "btn"} disabled={disabled} onClick={open}>
        <CloseLabel action={action} finish={finish} />
      </button>
      <ErrorLine error={error} />
      {info !== null && <CloseDialog {...target} first={info} onDone={onDone} onClose={() => { setInfo(null); onToggle(false); }} />}
    </>
  );
};
