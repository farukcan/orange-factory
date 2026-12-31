import {mkdir, writeFile} from "node:fs/promises";
import path from "node:path";
import {HTTPException} from "hono/http-exception";
import type {TemplateUpdate, TemplateUpdateRequest} from "../../shared/catalog.js";
import {loadClass, newAjv} from "../cards/classes.js";
import {CLI, ROOT, TEMPLATES_DIR} from "../config.js";
import {backupFile} from "../files/history.js";
import {resolveAllowed, resolveNew} from "../files/paths.js";
import {statOrNull, textOrNull} from "../fs-utils.js";
import {fail} from "../http.js";
import {ensureCliScript} from "./cli-script.js";
import {readConfig, writeConfig, type InstalledFile} from "./config.js";
import {renderTemplate, sha256} from "./install.js";
import {managedUpdates} from "./managed.js";

/**
 * Template updates (docs/spec.md §6): a tracked file whose template, rendered as it was installed, no longer
 * matches the recorded sha256. Applying backs the local file up and writes the new version; skipping keeps the
 * local file. Both record the new template's hash. A local file changed since the list was read is refused (409).
 * The CLI script, the CLAUDE.md block and the allow rule come from managed.ts: applied like the others, never skipped.
 * Past 100 lines on purpose: list, apply and skip share one notion of a pending update.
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
  return {path: file, template: entry.template, local, localSha256, next, changedLocally: localSha256 !== entry.sha256, managed: false};
};

export const listTemplateUpdates = async (): Promise<TemplateUpdate[]> => {
  const updates = await Promise.all(Object.entries((await readConfig()).installed).map(([file, entry]) => updateOf(file, entry)));
  // Managed first: "apply all" writes the script before any file that names it.
  return [...await managedUpdates(), ...updates.filter((update) => update !== null)];
};

/** The update as the list showed it, or 404 / 409: not pending, or the local file changed since. */
const pendingUpdate = async (request: TemplateUpdateRequest): Promise<TemplateUpdate> => {
  // A tracked file is looked up alone, so a broken CLAUDE.md or settings.json does not block it.
  const entry = (await readConfig()).installed[request.path] as InstalledFile | undefined;
  const update = entry === undefined ? (await managedUpdates()).find((managed) => managed.path === request.path) : await updateOf(request.path, entry);
  if (update === undefined || update === null) {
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

const writeUpdate = async (update: TemplateUpdate): Promise<void> => {
  if (update.managed) {
    // A fixed project path (the script, CLAUDE.md, .claude/settings.json): its folder may have been removed since Init.
    await mkdir(path.dirname(path.join(ROOT, update.path)), {recursive: true});
  }
  if (update.local === null) {
    const target = await resolveNew(update.path);
    await writeFile(target.real, update.next, {flag: "wx"});
  } else {
    const target = await resolveAllowed(update.path);
    await backupFile(target.real, target.rel);
    await writeFile(target.real, update.next);
  }
  if (update.next.includes(CLI)) {
    await ensureCliScript();
  }
  if (!update.managed) {
    await recordSeen(update);
  }
};

export const applyTemplateUpdate = async (request: TemplateUpdateRequest): Promise<void> => writeUpdate(await pendingUpdate(request));

/** An index.yaml whose `work` map names a status that the schema.yaml beside it, changed locally, does not have would break the class. */
const breaksClass = async (update: TemplateUpdate): Promise<boolean> => {
  const folder = path.posix.dirname(update.path);
  const schemaText = path.posix.basename(update.path) === "index.yaml" ? await textOrNull(path.join(ROOT, folder, "schema.yaml")) : null;
  return schemaText !== null && loadClass(newAjv(), {path: folder, schemaText, indexText: update.next}).error !== null;
};

/** Applies every update whose local file is as installed; the ones changed locally, or that would break their class, stay for their diff. */
export const applyAllTemplateUpdates = async (): Promise<number> => {
  const updates = (await listTemplateUpdates()).filter((update) => !update.changedLocally);
  // One at a time: each apply read-modify-writes config.yaml.
  let applied = 0;
  for (const update of updates) {
    if (!await breaksClass(update)) {
      await writeUpdate(update);
      applied += 1;
    }
  }
  return applied;
};

export const skipTemplateUpdate = async (request: TemplateUpdateRequest): Promise<void> => {
  const update = await pendingUpdate(request);
  if (update.managed) {
    return fail(400, `${update.path} is kept in step with the templates: apply it or leave it pending`);
  }
  await recordSeen(update);
};
