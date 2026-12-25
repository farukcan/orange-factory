import {useEffect, useState} from "react";
import {bytes} from "../format";
import {useI18n} from "../i18n/context";

/** The files attached to a message being written: a small preview of a picture, name and size, the upload's state. */

export type Attachment = {id: string; file: File; path: string | null; error: string | null};

const Preview = ({file}: {file: File}) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file]);
  // A picture the browser cannot show (HEIC) is left with its name and size.
  return url === null ? null : <img src={url} alt="" onError={() => setUrl(null)} />;
};

type Props = {items: Attachment[]; onRetry: (item: Attachment) => void; onRemove: (item: Attachment, next: HTMLElement | null) => void};

/** `onRemove` also gets the next file's Remove button, where the focus goes. */
export const AttachmentList = ({items, onRetry, onRemove}: Props) => {
  const {t} = useI18n();
  return items.length === 0 ? null : (
    <ul className="attachments" aria-label={t.attachments}>
      {items.map((item) => (
        <li key={item.id}>
          {item.file.type.startsWith("image/") && <Preview file={item.file} />}
          <span className="attachment-name">
            {item.file.name} <span className="muted">{bytes(item.file.size)}</span>
            {item.error !== null && <span role="alert"> · {t.attachmentFailed(item.error)}</span>}
          </span>
          {item.path === null && item.error === null && <span className="muted">{t.attachmentUploading}</span>}
          {item.error !== null && (
            <button type="button" className="btn" aria-label={`${t.attachmentRetry}: ${item.file.name}`}
              onClick={(event) => {
                // This button goes away while the file uploads: keep the focus in its row.
                event.currentTarget.closest("li")?.querySelector<HTMLElement>("[data-remove]")?.focus();
                onRetry(item);
              }}>
              {t.attachmentRetry}
            </button>
          )}
          <button type="button" className="btn" data-remove aria-label={`${t.attachmentRemove}: ${item.file.name}`}
            onClick={(event) => onRemove(item, event.currentTarget.closest("li")?.nextElementSibling?.querySelector<HTMLElement>("[data-remove]") ?? null)}>
            {t.attachmentRemove}
          </button>
        </li>
      ))}
    </ul>
  );
};
