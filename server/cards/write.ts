import {link, unlink} from "node:fs/promises";
import path from "node:path";
import {stringify} from "yaml";
import {CARD_FILE, slugify, type Card, type CardClass, type CardIndex, type CardRef, type NewCardRequest, type RenameCardRequest} from "../../shared/cards.js";
import type {SaveConflict} from "../../shared/files.js";
import {splitMarkdown} from "../../shared/markdown.js";
import {extractImages} from "../files/images.js";
import {resolveAllowed, resolveNew} from "../files/paths.js";
import {refuseLink, writeExclusive} from "../files/remove.js";
import {readFileView} from "../files/view.js";
import {fail} from "../http.js";
import {loadCardIndex} from "./load.js";
import {withClassLock} from "./lock.js";

/** New cards and slug renames (docs/spec.md §3.5). File names are computed here, never taken from a client. */

export type NewCardFile = CardRef & {text: string};

const numberOf = (id: string): number => Number(id.slice(id.lastIndexOf("-") + 1));

/**
 * The next card of a class: id = highest in the class (all groups) + 1, slug from the title, and
 * frontmatter from the schema: title, `created` = today, the request's fields over the `default`s, required
 * fields left empty, an optional field sent as null left out; then the request's body. A field that is not the client's to set is a 400. Pure.
 * Callers hold the class's lock from reading the cards to writing the file.
 */
export const newCardFile = (cls: CardClass, cards: Card[], {title, fields, body}: Omit<NewCardRequest, "classPath">, today: string): NewCardFile => {
  if (cls.settings === null || cls.schema === null) {
    return fail(400, `${cls.path} cannot take new cards until it is fixed: ${cls.error}`);
  }
  const {properties, required} = cls.schema;
  const refused = Object.keys(fields).filter((key) => key === "title" || key === "created" || !Object.hasOwn(properties, key));
  if (refused.length > 0) {
    return fail(400, `${cls.path}: fields cannot set ${refused.join(", ")} (not in schema.yaml, or title / created)`);
  }
  const highest = Math.max(0, ...cards.filter((card) => card.classPath === cls.path).map((card) => numberOf(card.id)));
  const id = `${cls.settings.prefix}-${String(highest + 1).padStart(3, "0")}`;
  const data = Object.fromEntries(Object.entries(properties).flatMap(([key, property]): [string, unknown][] =>
    key === "title" ? [[key, title]] : key === "created" ? [[key, today]]
      : Object.hasOwn(fields, key) ? (fields[key] === null && !required.includes(key) ? [] : [[key, fields[key]]]) : "default" in property ? [[key, property.default]] : required.includes(key) ? [[key, null]] : []));
  const slug = slugify(title);
  const text = `---\n${stringify(data, {nullStr: ""})}---\n${body.trim() === "" ? "" : `\n${body}${body.endsWith("\n") ? "" : "\n"}`}`;
  return {id, path: `${cls.path}/${slug === "" ? id : `${id}-${slug}`}.md`, text};
};

const localDay = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const classIn = (index: CardIndex, classPath: string): CardClass =>
  index.classes.find((candidate) => candidate.path === classPath) ?? fail(404, `no card class at ${classPath}`);

const createLocked = async (request: NewCardRequest): Promise<CardRef> => {
  const index = await loadCardIndex();
  const cls = classIn(index, request.classPath);
  const file = newCardFile(cls, index.cards, request, localDay(new Date()));
  const target = await resolveNew(file.path);
  await writeExclusive(target.real, target.rel, await extractImages(target.rel, file.text));
  return {id: file.id, path: file.path};
};

export const createCard = async (request: NewCardRequest): Promise<CardRef> => {
  // Checked before locking too: the lock file goes into the class's folder.
  classIn(await loadCardIndex(), request.classPath);
  return withClassLock(request.classPath, () => createLocked(request));
};

export type RenameOutcome = {renamed: CardRef} | {conflict: SaveConflict};

/** Renames the card file so its slug matches its title; the id, and so every link to it, stays. */
export const renameCard = async (request: RenameCardRequest): Promise<RenameOutcome> => {
  const target = await resolveAllowed(request.path);
  await refuseLink(target);
  const view = await readFileView(target.rel);
  if (view.version !== request.baseVersion || view.text === null) {
    return view.version === null ? fail(400, `${target.rel} is not a text file`) : {conflict: {reason: "changed_on_disk", currentVersion: view.version}};
  }
  const match = CARD_FILE.exec(path.posix.basename(target.rel)) ?? fail(400, `${target.rel} is not a card file`);
  const {frontmatter} = splitMarkdown(view.text);
  const title = frontmatter.kind === "data" && typeof (frontmatter.data as {title?: unknown} | null)?.title === "string"
    ? (frontmatter.data as {title: string}).title : fail(400, `${target.rel} has no title to take the slug from`);
  const slug = slugify(title);
  const next = path.posix.join(path.posix.dirname(target.rel), slug === "" ? `${match[1]}.md` : `${match[1]}-${slug}.md`);
  if (next === target.rel) {
    return fail(400, `${target.rel} already matches its title`);
  }
  const dest = await resolveNew(next);
  // A hard link then unlink: unlike rename it fails instead of replacing a file already at `next`.
  await link(target.real, dest.real).catch((error: NodeJS.ErrnoException) =>
    (error.code === "EEXIST" ? fail(409, `${next} already exists`) : Promise.reject(error)));
  await unlink(target.real);
  return {renamed: {id: match[1], path: next}};
};
