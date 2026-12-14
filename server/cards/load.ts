import {readFile} from "node:fs/promises";
import path from "node:path";
import type {CardIndex} from "../../shared/cards.js";
import {ROOT, TEMPLATES_DIR} from "../config.js";
import {listFiles} from "../files/tree.js";
import {buildIndex, ownerOf} from "./build.js";

/**
 * The card index of the project on disk: classes are the folders the file tree shows a schema.yaml
 * in (gitignore and hidden paths applied), cards the markdown files under them.
 * shortcut: rebuilt from disk on every call (one tree listing + reading every card); cache it per
 * change event if projects with thousands of cards make the panel slow.
 */

// The package's own class templates are not classes (they only show up when the project is orange-factory itself).
const TEMPLATES_REL = `${path.relative(ROOT, TEMPLATES_DIR).split(path.sep).join("/")}/`;

const readText = (rel: string): Promise<string> => readFile(path.join(ROOT, rel), "utf8");

const readOptional = (rel: string): Promise<string | null> => readText(rel).catch((error: NodeJS.ErrnoException) =>
  (error.code === "ENOENT" ? null : Promise.reject(error)));

export const loadCardIndex = async (): Promise<CardIndex> => {
  const tree = await listFiles((rel) => rel.endsWith(".md") || path.posix.basename(rel) === "schema.yaml");
  if (tree.truncated) {
    throw new Error("the project has more markdown files than the panel lists; cards beyond the limit would be missed");
  }
  const classPaths = tree.entries.filter((entry) => path.posix.basename(entry.path) === "schema.yaml" && !entry.path.startsWith(TEMPLATES_REL))
    .map((entry) => path.posix.dirname(entry.path));
  const classSources = await Promise.all(classPaths.map(async (dir) => ({
    path: dir, schemaText: await readText(`${dir}/schema.yaml`), indexText: await readOptional(`${dir}/index.yaml`),
  })));
  const cardEntries = tree.entries.filter((entry) => entry.path.endsWith(".md") && ownerOf(classPaths, entry.path) !== null);
  const cardSources = await Promise.all(cardEntries.map(async (entry) => ({path: entry.path, text: await readText(entry.path), modifiedAt: entry.modifiedAt})));
  return buildIndex(classSources, cardSources);
};
