import {useI18n} from "../i18n/context";
import type {Attachments} from "./useAttachments";

/** The first message in a start dialog: its text and the files pasted, dropped on it or picked. */

type Props = {id: string; rows: number; value: string; onChange: (value: string) => void; attachments: Attachments};

export const MessageField = ({id, rows, value, onChange, attachments}: Props) => {
  const {t} = useI18n();
  return (
    <div className={attachments.dropping ? "message-field dropping" : "message-field"} {...attachments.dropZone}>
      <label className="label" htmlFor={id}>{t.message}</label>
      <textarea id={id} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} onPaste={attachments.onPaste} />
      {attachments.list}
      <div className="row">{attachments.button}</div>
    </div>
  );
};
