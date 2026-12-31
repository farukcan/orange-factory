import {mkdir, writeFile} from "node:fs/promises";
import path from "node:path";
import {CLI_SCRIPT, ROOT} from "../config.js";
import {backupFile} from "../files/history.js";
import {textOrNull} from "../fs-utils.js";
import {renderTemplate} from "./install.js";

/** The project's .orange-factory/cli.mjs (docs/spec.md §6): the command the templates and the allow rule name. */

const FILE = path.join(ROOT, CLI_SCRIPT);

export const cliScript = (): Promise<string> => renderTemplate("cli.mjs", "");

/** Writes this version's script (backing up one it changes); false: it was already so. */
export const writeCliScript = async (): Promise<boolean> => {
  const [text, next] = await Promise.all([textOrNull(FILE), cliScript()]);
  if (text === next) {
    return false;
  }
  if (text !== null) {
    await backupFile(FILE, CLI_SCRIPT);
  }
  await mkdir(path.dirname(FILE), {recursive: true});
  await writeFile(FILE, next);
  return true;
};

/** Writes the script only where there is none: a file that names it must not arrive without it. */
export const ensureCliScript = async (): Promise<void> => {
  if (await textOrNull(FILE) === null) {
    await writeCliScript();
  }
};
