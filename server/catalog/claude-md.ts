import {readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import type {Language} from "../../shared/catalog.js";
import {ROOT, TEMPLATES_DIR} from "../config.js";
import {backupFile} from "../files/history.js";
import {textOrNull} from "../fs-utils.js";
import {fail} from "../http.js";

/** The Orange Factory block of the project's CLAUDE.md (docs/spec.md §6): added once, replaced on the next Init. */

const START = "<!-- orange-factory:start -->";
const END = "<!-- orange-factory:end -->";
const LANGUAGE_NAMES: Record<Language, string> = {tr: "Turkish", en: "English"};

/** `text` with `block` in place of its marked block, or appended when it has none; just `block` without a file. */
export const withOrangeFactoryBlock = (text: string | null, block: string): string => {
  if (text === null) {
    return block;
  }
  const start = text.indexOf(START);
  const end = text.indexOf(END, start);
  if ((start === -1) !== (end === -1)) {
    return fail(409, `CLAUDE.md has only one of ${START} / ${END}: fix or remove the Orange Factory block, then run Init again`);
  }
  return start === -1 ? `${text.trimEnd()}\n\n${block}` : `${text.slice(0, start)}${block.trimEnd()}${text.slice(end + END.length)}`;
};

/** Writes the block (backing up a CLAUDE.md it changes); false: it was already as it should be. */
export const writeClaudeMdBlock = async (dir: string, language: Language): Promise<boolean> => {
  const block = (await readFile(path.join(TEMPLATES_DIR, "claude-md.md"), "utf8"))
    .replaceAll("{{dir}}", dir).replaceAll("{{language}}", LANGUAGE_NAMES[language]);
  const file = path.join(ROOT, "CLAUDE.md");
  const text = await textOrNull(file);
  const next = withOrangeFactoryBlock(text, block);
  if (next === text) {
    return false;
  }
  if (text !== null) {
    await backupFile(file, "CLAUDE.md");
  }
  await writeFile(file, next);
  return true;
};
