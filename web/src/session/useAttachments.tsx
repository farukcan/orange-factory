import {Paperclip} from "lucide-react";
import {useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type ReactNode} from "react";
import {MAX_ATTACHMENTS, type AttachmentUpload, type SavedAttachment} from "../../../shared/attachments";
import {messageOf, postJson} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {AttachmentList, type Attachment} from "./AttachmentList";
import {admit, isOnlyNames, pickedFrom, type Picked} from "./picked-files";

/**
 * The files of a message being written, uploaded as they are added (MD-033). A file that fails to
 * upload stays, to retry or remove: until then the message is not `ready`. `clear` drops the files
 * of the render it was taken from, so one added while the message was being sent is kept.
 * `initial`: files already uploaded, handed on from another message box.
 * Past 100 lines on purpose: every way in and out of one list.
 */

export type Attachments = {
  items: Attachment[];
  paths: string[];
  ready: boolean;
  clear: () => void;
  onPaste: (event: ClipboardEvent) => void;
  dropping: boolean;
  dropZone: {onDragOver: (event: DragEvent) => void; onDragLeave: (event: DragEvent) => void; onDrop: (event: DragEvent) => void};
  button: ReactNode;
  list: ReactNode;
};

const hasFiles = (transfer: DataTransfer | null): boolean => transfer?.types.includes("Files") === true;

const base64Of = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve((reader.result as string).split(",")[1] ?? "");
  reader.onerror = () => reject(reader.error ?? new Error(`could not read ${file.name}`));
  reader.readAsDataURL(file);
});

const upload = async (file: File): Promise<string> => {
  const body: AttachmentUpload = {name: file.name, data: await base64Of(file)};
  return (await postJson<SavedAttachment>("/api/attachments", body)).path;
};

/** A file dropped beside the box would open in the tab and take the draft with it. */
export const useNoStrayDrops = (): void => useEffect(() => {
  const refuse = (event: globalThis.DragEvent): void => {
    if (!event.defaultPrevented && hasFiles(event.dataTransfer)) {
      event.preventDefault();
      event.dataTransfer!.dropEffect = "none";
    }
  };
  window.addEventListener("dragover", refuse);
  window.addEventListener("drop", refuse);
  return () => { window.removeEventListener("dragover", refuse); window.removeEventListener("drop", refuse); };
}, []);

export const useAttachments = (initial: Attachment[]): Attachments => {
  const {t} = useI18n();
  const [items, setItems] = useState<Attachment[]>(initial);
  const [refused, setRefused] = useState<string[]>([]);
  const [announced, setAnnounced] = useState("");
  const [dropping, setDropping] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  useNoStrayDrops();
  const patch = (id: string, change: Partial<Attachment>): void =>
    setItems((current) => current.map((item) => (item.id === id ? {...item, ...change} : item)));
  const start = ({id, file}: Attachment): void => {
    patch(id, {error: null});
    upload(file).then((path) => patch(id, {path}), (failure: unknown) => patch(id, {error: messageOf(failure)}));
  };
  const attach = (picked: Picked): void => {
    const {accepted, refused: reasons} = admit(picked, items.length, t);
    const added = accepted.map((file): Attachment => ({id: crypto.randomUUID(), file, path: null, error: null}));
    setRefused(reasons);
    setItems((current) => [...current, ...added]);
    added.forEach(start);
    if (added.length > 0) {
      setAnnounced(t.attached(accepted.map((file) => file.name).join(", "), items.length + added.length, MAX_ATTACHMENTS));
    }
  };
  const remove = (gone: Attachment, next: HTMLElement | null): void => {
    (next ?? add.current)?.focus();
    setItems((current) => current.filter((item) => item.id !== gone.id));
    setRefused([]);
    setAnnounced(t.detached(gone.file.name, items.length - 1, MAX_ATTACHMENTS));
  };
  return {
    items,
    paths: items.flatMap((item) => (item.path === null ? [] : [item.path])),
    ready: items.every((item) => item.path !== null),
    clear: () => {
      setItems((current) => current.filter((item) => !items.some((sent) => sent.id === item.id)));
      setRefused([]);
      setAnnounced("");
    },
    onPaste: (event) => {
      const picked = pickedFrom(event.clipboardData);
      const names = [...picked.files.map((file) => file.name), ...picked.folders];
      if (names.length > 0 && isOnlyNames(event.clipboardData.getData("text/plain"), names)) {
        event.preventDefault();
        attach(picked);
      }
    },
    dropping,
    dropZone: {
      onDragOver: (event) => { if (hasFiles(event.dataTransfer)) { event.preventDefault(); setDropping(true); } },
      onDragLeave: (event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { setDropping(false); } },
      onDrop: (event) => {
        if (hasFiles(event.dataTransfer)) {
          event.preventDefault();
          setDropping(false);
          attach(pickedFrom(event.dataTransfer));
        }
      },
    },
    button: (
      <>
        <button type="button" className="btn" ref={add} onClick={() => picker.current?.click()}><Paperclip size={14} aria-hidden="true" />{t.attachFile}</button>
        <input type="file" multiple hidden ref={picker} onChange={(event) => {
          attach({files: [...event.target.files ?? []], folders: []});
          // The same file can be picked again after it was removed.
          event.target.value = "";
        }} />
      </>
    ),
    list: (
      <>
        <AttachmentList items={items} onRetry={start} onRemove={remove} />
        {refused.map((reason, index) => <ErrorLine key={`${index}:${reason}`} error={reason} />)}
        <p className="sr-only" aria-live="polite">{announced}</p>
      </>
    ),
  };
};
