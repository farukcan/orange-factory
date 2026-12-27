import {useEffect, useRef} from "react";
import {useI18n} from "../i18n/context";
import type {Attachments} from "./useAttachments";

/** The first message in a start dialog: its text and the files pasted, dropped on it or picked. */

type Props = {id: string; rows: number; value: string; onChange: (value: string) => void; attachments: Attachments};

export const MessageField = ({id, rows, value, onChange, attachments}: Props) => {
  const {t} = useI18n();
  const box = useRef<HTMLTextAreaElement>(null);
  // A prepared prompt ends where the request goes: start typing there, with that line in view.
  useEffect(() => {
    box.current?.setSelectionRange(box.current.value.length, box.current.value.length);
    box.current?.scrollTo({top: box.current.scrollHeight});
  }, []);
  return (
    <div className={attachments.dropping ? "message-field dropping" : "message-field"} {...attachments.dropZone}>
      <label className="label" htmlFor={id}>{t.message}</label>
      <textarea ref={box} id={id} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} onPaste={attachments.onPaste} />
      {attachments.list}
      <div className="row">{attachments.button}</div>
    </div>
  );
};
