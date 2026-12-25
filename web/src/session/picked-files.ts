import {MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS} from "../../../shared/attachments";
import {bytes} from "../format";
import type {Dict} from "../i18n/tr";

/** What a paste, a drop or the file picker brought: which of it can be attached, and why the rest cannot. */

export type Picked = {files: File[]; folders: string[]};

/** Read during the event: the browser empties the transfer once it is over. */
export const pickedFrom = (transfer: DataTransfer): Picked => {
  const items = [...transfer.items].filter((item) => item.kind === "file")
    .map((item) => ({file: item.getAsFile(), entry: item.webkitGetAsEntry()}));
  return {
    files: items.flatMap(({file, entry}) => (file === null || entry?.isDirectory === true ? [] : [file])),
    folders: items.flatMap(({entry}) => (entry?.isDirectory === true ? [entry.name] : [])),
  };
};

/** Whether pasted text is only the names of the files copied with it (Finder adds them), not text to insert: Excel copies text and a picture of it. */
export const isOnlyNames = (text: string, names: string[]): boolean => {
  const known = new Set(names.map((name) => name.normalize("NFC")));
  return text.split(/[\r\n]+/).every((line) => line.trim() === "" || known.has(line.normalize("NFC")));
};

/** The files that fit beside the `count` already attached, and a reason for each thing refused. */
export const admit = ({files, folders}: Picked, count: number, t: Dict): {accepted: File[]; refused: string[]} => {
  const fitting = files.filter((file) => file.size <= MAX_ATTACHMENT_BYTES);
  const room = Math.max(0, MAX_ATTACHMENTS - count);
  return {
    accepted: fitting.slice(0, room),
    refused: [
      ...folders.map((name) => t.attachmentFolder(name)),
      ...files.filter((file) => file.size > MAX_ATTACHMENT_BYTES)
        .map((file) => t.attachmentTooBig(file.name, bytes(MAX_ATTACHMENT_BYTES))),
      ...fitting.slice(room).map((file) => t.attachmentTooMany(file.name, MAX_ATTACHMENTS)),
    ],
  };
};
