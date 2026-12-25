import {randomUUID} from "node:crypto";
import {mkdir, readdir, readFile, rm, writeFile} from "node:fs/promises";
import path from "node:path";
import {CACHE_DIR, ensureCacheDir, ROOT} from "./config.js";
import {statOrNull, textOrNull} from "./fs-utils.js";
import {inboxDir} from "./hooks/inbox.mjs";

/** The files attached to messages, in .orange-factory/cache/attachments/; the message names them by path (MD-033). */

const ATTACHMENTS_DIR = path.join(CACHE_DIR, "attachments");
const DAY_MS = 86_400_000;
const KEEP_MS = 30 * DAY_MS;
// With the prefix, 60 characters of 4 bytes stay under the 255 bytes a file name may have.
const NAME_LENGTH = 60;

/** The name's last part with only letters, digits, spaces and `._()-`: nothing that leaves the folder or breaks the message's lines. */
const safeName = (name: string): string =>
  [...(name.normalize("NFC").split(/[/\\]/).at(-1) ?? "").replace(/[^\p{L}\p{M}\p{N} ._()-]/gu, "_")].slice(-NAME_LENGTH).join("").trim();

/** Writes the file under a name of its own and returns its absolute path. */
export const saveAttachment = async (name: string, bytes: Buffer): Promise<string> => {
  await ensureCacheDir();
  await mkdir(ATTACHMENTS_DIR, {recursive: true});
  const file = path.join(ATTACHMENTS_DIR, `${randomUUID().slice(0, 8)}-${safeName(name)}`);
  await writeFile(file, bytes, {flag: "wx"});
  return file;
};

const namesIn = (dir: string): Promise<string[]> =>
  readdir(dir).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? [] : Promise.reject(error)));

/** Removes attachments older than 30 days, except those a message still in the inbox names. */
export const sweepAttachments = async (now: number): Promise<void> => {
  const inbox = inboxDir(ROOT);
  const [names, queued] = await Promise.all([
    namesIn(ATTACHMENTS_DIR),
    namesIn(inbox).then((files) => Promise.all(files.map((file) => textOrNull(path.join(inbox, file))))),
  ]);
  // A saved name holds no character JSON escapes, so the message files are searched as they are.
  await Promise.all(names.filter((name) => !queued.some((text) => text?.includes(name))).map(async (name) => {
    const file = path.join(ATTACHMENTS_DIR, name);
    const stats = await statOrNull(file);
    if (stats !== null && now - stats.mtimeMs > KEEP_MS) {
      await rm(file, {force: true});
    }
  }));
};

/** Sweeps now and once a day while the panel runs; a failure is logged and never stops the panel. */
export const keepAttachmentsSwept = (): void => {
  const sweep = (): void => {
    sweepAttachments(Date.now()).catch((error: Error) => {
      console.error("orange-factory: could not remove old attachments", {dir: ATTACHMENTS_DIR, error: error.message});
    });
  };
  sweep();
  setInterval(sweep, DAY_MS).unref();
};
