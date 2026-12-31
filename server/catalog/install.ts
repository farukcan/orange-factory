import {createHash} from "node:crypto";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import type {InstallReport} from "../../shared/catalog.js";
import {CLI, ROOT, TEMPLATES_DIR, VERSION} from "../config.js";
import {USER_PREFIX} from "../files/paths.js";
import {statOrNull, textOrNull} from "../fs-utils.js";
import {fail} from "../http.js";
import {settingsIn, SHARED_SETTINGS} from "../hooks/install.js";
import {withAllowRule, type Settings} from "../hooks/settings.js";
import {readConfig, writeConfig, type InstalledFile} from "./config.js";
import type {CatalogItem} from "./items.js";

/**
 * Copies catalog items into the project (docs/spec.md §6). An item whose folder or file is already there is
 * never written: identical to its template it is tracked, otherwise it stays local and untracked. `dir`: the
 * card folder, written into the templates for {{dir}}. Created and tracked files go to config.yaml.
 */

type Outcome = keyof InstallReport;

// Skills and agents open cards with `npx … card new`: allowed in .claude/settings.json, so it runs in any permission mode.
/** Card classes go into the project: a "~/" folder would name a Claude account's agents or skills (docs/spec.md §7). */
export const requireProjectFolder = (folder: string): void => {
  if (folder.startsWith(USER_PREFIX)) {
    fail(400, `${folder} is not a project folder: card classes are installed inside the project`);
  }
};

export const CARD_NEW_RULE = `Bash(${CLI} card new:*)`;
// The rule as versions that pinned in the command wrote it; the github: one from before npm stays (M5 decision).
const OLD_CARD_NEW_RULE = /^Bash\(npx -y orange-factory@\S+ card new:\*\)$/;

/** `settings` allowing the card command instead of an earlier version's pinned one. */
export const withCardNewRule = (settings: Settings): Settings => {
  const allow = (settings.permissions?.allow ?? []).filter((rule) => rule === CARD_NEW_RULE || !OLD_CARD_NEW_RULE.test(rule));
  return withAllowRule({...settings, permissions: {...settings.permissions, allow}}, CARD_NEW_RULE);
};

export const renderTemplate = async (template: string, dir: string): Promise<string> =>
  (await readFile(path.join(TEMPLATES_DIR, template), "utf8")).replaceAll("{{dir}}", dir).replaceAll("{{cli}}", CLI).replaceAll("{{version}}", VERSION);

export const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

const installItem = async (item: CatalogItem, texts: string[]): Promise<Outcome> => {
  if (await statOrNull(path.join(ROOT, item.target)) !== null) {
    const local = await Promise.all(item.files.map((file) => textOrNull(path.join(ROOT, file.target))));
    return local.every((text, i) => text === texts[i]) ? "tracked" : "local";
  }
  // shortcut: no rollback; a failed write leaves a partial class folder (then "local"). Write via a temp folder if that ever happens.
  await Promise.all(item.files.map(async (file, i) => {
    await mkdir(path.dirname(path.join(ROOT, file.target)), {recursive: true});
    await writeFile(path.join(ROOT, file.target), texts[i], {flag: "wx"});
  }));
  return "created";
};

// shortcut: config.yaml is read-modify-written without a lock; two installs at once can drop entries. Lock if installs ever run concurrently.
export const installItems = async (items: CatalogItem[], dir: string): Promise<InstallReport> => {
  const texts = await Promise.all(items.map((item) => Promise.all(item.files.map((file) => renderTemplate(file.template, dir)))));
  const outcomes = await Promise.all(items.map((item, i) => installItem(item, texts[i])));
  const installed: [string, InstalledFile][] = items.flatMap((item, i) => (outcomes[i] === "local" ? [] :
    item.files.map((file, j): [string, InstalledFile] => [file.target, {template: file.template, dir, sha256: sha256(texts[i][j])}])));
  const config = await readConfig();
  await writeConfig({...config, installed: {...config.installed, ...Object.fromEntries(installed)}});
  const of = (outcome: Outcome): string[] => items.filter((_, i) => outcomes[i] === outcome).map((item) => item.target);
  return {created: of("created"), tracked: of("tracked"), local: of("local")};
};

/** Puts CARD_NEW_RULE in the shared settings (replacing an earlier version's); false: it was there. */
export const allowCardNew = async (): Promise<boolean> => {
  const settings = await settingsIn(SHARED_SETTINGS);
  const next = withCardNewRule(settings);
  if (JSON.stringify(next) === JSON.stringify(settings)) {
    return false;
  }
  await mkdir(path.dirname(SHARED_SETTINGS), {recursive: true});
  await writeFile(SHARED_SETTINGS, `${JSON.stringify(next, null, 2)}\n`);
  return true;
};
