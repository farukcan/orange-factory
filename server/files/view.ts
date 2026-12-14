import {readFile, stat} from "node:fs/promises";
import {isMedia, kindByName, type FileView} from "../../shared/files.js";
import {fail} from "../http.js";
import {fileUrl, looksBinary, MAX_TEXT_BYTES, versionOf} from "./kind.js";
import {resolveAllowed} from "./paths.js";

/** A file as the panel opens it: media gets a URL, text gets its content and the version to save from. */
export const readFileView = async (requested: string): Promise<FileView> => {
  const target = await resolveAllowed(requested);
  const info = await stat(target.abs);
  if (!info.isFile()) {
    fail(400, `${target.rel} is a folder, not a file`);
  }
  const named = kindByName(target.rel);
  const base = {path: target.rel, bytes: info.size, modifiedAt: info.mtime.toISOString(), url: fileUrl(target.rel)};
  if (isMedia(named) || named === "binary") {
    return {...base, kind: named, text: null, tooLarge: false, version: null};
  }
  if (info.size > MAX_TEXT_BYTES) {
    return {...base, kind: "text", text: null, tooLarge: true, version: null};
  }
  const content = await readFile(target.abs);
  if (looksBinary(content)) {
    return {...base, kind: "binary", text: null, tooLarge: false, version: null};
  }
  return {...base, kind: "text", text: content.toString("utf8"), tooLarge: false, version: versionOf(content)};
};
