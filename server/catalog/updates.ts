import {writeFile} from "node:fs/promises";
import path from "node:path";
import {HTTPException} from "hono/http-exception";
import type {TemplateUpdate, TemplateUpdateRequest} from "../../shared/catalog.js";
import {TEMPLATES_DIR} from "../config.js";
import {backupFile} from "../files/history.js";
import {resolveAllowed, resolveNew} from "../files/paths.js";
import {statOrNull, textOrNull} from "../fs-utils.js";
import {fail} from "../http.js";
import {readConfig, writeConfig, type InstalledFile} from "./config.js";
import {renderTemplate, sha256} from "./install.js";

/**
 * Template updates (docs/spec.md §6): a tracked file whose template, rendered as it was installed, no longer
 * matches the recorded sha256. Applying backs the local file up and writes the new version; skipping keeps the
 * local file. Both record the new template's hash. A local file changed since the list was read is refused (409).
 */

// shortcut: a template removed from the package, or a tracked file whose folder is gone, is not reported; list them if that ever confuses.
const updateOf = async (file: string, entry: InstalledFile): Promise<TemplateUpdate | null> => {
  if (await statOrNull(path.join(TEMPLATES_DIR, entry.template)) === null) {
    return null;
  }
  const next = await renderTemplate(entry.template, entry.dir);
  if (sha256(next) === entry.sha256) {
    return null;
  }
  const target = await resolveNew(file).catch((error: unknown) => (error instanceof HTTPException && error.status === 404 ? null : Promise.reject(error)));
  if (target === null) {
    return null;
  }
  const local = await textOrNull(target.real);
  const localSha256 = local === null ? null : sha256(local);
  return {path: file, template: entry.template, local, localSha256, next, changedLocally: localSha256 !== entry.sha256};
};

export const listTemplateUpdates = async (): Promise<TemplateUpdate[]> => {
  const updates = await Promise.all(Object.entries((await readConfig()).installed).map(([file, entry]) => updateOf(file, entry)));
  return updates.filter((update) => update !== null);
};

/** The update as the list showed it, or 404 / 409: not pending, or the local file changed since. */
const pendingUpdate = async (request: TemplateUpdateRequest): Promise<TemplateUpdate> => {
  const entry = (await readConfig()).installed[request.path] as InstalledFile | undefined;
  const update = entry === undefined ? null : await updateOf(request.path, entry);
  if (update === null) {
    return fail(404, `${request.path} has no template update`);
  }
  if (update.localSha256 !== request.localSha256) {
    return fail(409, `${request.path} changed on disk since the update was shown; reload the list`);
  }
  return update;
};

const recordSeen = async (update: TemplateUpdate): Promise<void> => {
  const config = await readConfig();
  const entry = config.installed[update.path];
  await writeConfig({...config, installed: {...config.installed, [update.path]: {...entry, sha256: sha256(update.next)}}});
};

export const applyTemplateUpdate = async (request: TemplateUpdateRequest): Promise<void> => {
  const update = await pendingUpdate(request);
  if (update.local === null) {
    const target = await resolveNew(update.path);
    await writeFile(target.real, update.next, {flag: "wx"});
  } else {
    const target = await resolveAllowed(update.path);
    await backupFile(target.real, target.rel);
    await writeFile(target.real, update.next);
  }
  await recordSeen(update);
};

export const skipTemplateUpdate = async (request: TemplateUpdateRequest): Promise<void> => recordSeen(await pendingUpdate(request));
