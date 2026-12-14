import {mkdir, readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import type {HooksStatus} from "../../shared/sessions.js";
import {ROOT, STATE_DIR} from "../config.js";
import {textOrNull} from "../fs-utils.js";
import {hasPanelHooks, withPanelHooks, type Settings} from "./settings.js";

/**
 * Puts the inbox hooks into the project: the compiled scripts into .orange-factory/hooks/ (beside
 * this file in dist/server/hooks), registered in .claude/settings.local.json, which stays on this
 * machine. Claude Code reads hooks when a session starts: sessions already open do not get them.
 */

const HOOKS_DIR = path.join(STATE_DIR, "hooks");
const LOCAL_SETTINGS = path.join(ROOT, ".claude", "settings.local.json");
export const SHARED_SETTINGS = path.join(ROOT, ".claude", "settings.json");
const SCRIPTS = ["inbox.mjs", "panel-inbox.mjs", "panel-wait.mjs"];

// Runs after every tool call, so node starts only while the panel has queued a message for some
// session: with no match the glob stays literal and the test fails.
const GATE = `#!/bin/sh
set -- "$CLAUDE_PROJECT_DIR"/.orange-factory/cache/inbox/*.json
[ -e "$1" ] || exit 0
exec node "$CLAUDE_PROJECT_DIR/.orange-factory/hooks/panel-inbox.mjs"
`;

const scriptFiles = async (): Promise<{name: string; text: string}[]> => [
  ...await Promise.all(SCRIPTS.map(async (name) => ({name, text: await readFile(path.join(import.meta.dirname, name), "utf8")}))),
  {name: "panel-inbox.sh", text: GATE},
  {name: ".gitignore", text: "*\n"},
];

export const settingsIn = async (file: string): Promise<Settings> => {
  const text = await textOrNull(file);
  try {
    return text === null ? {} : JSON.parse(text) as Settings;
  } catch (error) {
    throw new Error(`${path.relative(ROOT, file)} is not valid JSON (${(error as Error).message}); fix it, then install again`);
  }
};

/** installed: registered and every script as this panel version ships it; outdated: registered, scripts differ. */
export const hooksStatus = async (): Promise<HooksStatus> => {
  const registered = hasPanelHooks(await settingsIn(LOCAL_SETTINGS)) || hasPanelHooks(await settingsIn(SHARED_SETTINGS));
  if (!registered) {
    return "missing";
  }
  const current = await Promise.all((await scriptFiles()).map(async (file) => await textOrNull(path.join(HOOKS_DIR, file.name)) === file.text));
  return current.every(Boolean) ? "installed" : "outdated";
};

export const installHooks = async (): Promise<void> => {
  const files = await scriptFiles();
  await mkdir(HOOKS_DIR, {recursive: true});
  await Promise.all(files.map((file) => writeFile(path.join(HOOKS_DIR, file.name), file.text)));
  const settings = await settingsIn(LOCAL_SETTINGS);
  if (!hasPanelHooks(settings)) {
    await mkdir(path.dirname(LOCAL_SETTINGS), {recursive: true});
    await writeFile(LOCAL_SETTINGS, `${JSON.stringify(withPanelHooks(settings), null, 2)}\n`);
  }
};
