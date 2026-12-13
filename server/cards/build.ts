import path from "node:path";
import {CARD_FILE, WIKI_LINK, type Card, type CardIndex} from "../../shared/cards.js";
import {splitMarkdown} from "../../shared/markdown.js";
import {loadClass, newAjv, type ClassSource, type LoadedClass} from "./classes.js";

/**
 * The card index from class and card file texts. Pure. Checks (docs/spec.md §3.3): frontmatter
 * against the class schema, and every relation value and [[ID]] link names an existing card (of
 * the relation's target class).
 */

export type CardSource = {path: string; text: string; modifiedAt: string};

/** The class a file belongs to: the deepest class folder above it, or null. */
export const ownerOf = (classPaths: string[], file: string): string | null =>
  classPaths.filter((dir) => file.startsWith(`${dir}/`)).sort((a, b) => b.length - a.length)[0] ?? null;

// Code spans and fences may show [[ID]] as an example: not a link.
const prose = (body: string): string => body.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, "").replace(/`[^`\n]*`/g, "");

const relationIds = (value: unknown): string[] =>
  (typeof value === "string" ? [value] : Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);

const parseCard = (owner: LoadedClass, source: CardSource): Card | null => {
  const match = CARD_FILE.exec(path.posix.basename(source.path));
  if (match === null) {
    return null;
  }
  const {frontmatter, body} = splitMarkdown(source.text);
  const data = frontmatter.kind === "data" && typeof frontmatter.data === "object" && frontmatter.data !== null && !Array.isArray(frontmatter.data)
    ? frontmatter.data as Record<string, unknown> : {};
  const errors = frontmatter.kind === "invalid" ? [`frontmatter is not valid YAML: ${frontmatter.error}`]
    : frontmatter.kind === "none" ? ["no frontmatter"] : [];
  if (owner.validate !== null && frontmatter.kind === "data" && !owner.validate(data)) {
    errors.push(...(owner.validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message ?? "is invalid"}`));
  }
  const relations = Object.keys(owner.settings?.relations ?? {}).flatMap((field) => relationIds(data[field]));
  const wiki = [...prose(body).matchAll(WIKI_LINK)].map((link) => link[1]);
  const dir = path.posix.dirname(source.path);
  return {
    id: match[1], path: source.path, classPath: owner.path, group: dir === owner.path ? "" : dir.slice(owner.path.length + 1),
    slug: match[3] ?? "", title: typeof data.title === "string" ? data.title : null, data,
    modifiedAt: source.modifiedAt, errors, links: [...new Set([...relations, ...wiki])],
  };
};

const linkErrors = (card: Card, owner: LoadedClass, byId: Map<string, Card>): string[] => {
  const relationErrors = Object.entries(owner.settings?.relations ?? {}).flatMap(([field, target]) =>
    relationIds(card.data[field]).flatMap((id) => {
      const found = byId.get(id);
      return found === undefined ? [`${field}: ${id} does not exist`] : found.classPath === target ? [] : [`${field}: ${id} is not in ${target}`];
    }));
  const relationValues = new Set(Object.keys(owner.settings?.relations ?? {}).flatMap((field) => relationIds(card.data[field])));
  const wikiErrors = card.links.filter((id) => !relationValues.has(id) && !byId.has(id)).map((id) => `[[${id}]] does not exist`);
  return [...relationErrors, ...wikiErrors];
};

const byOrder = (a: LoadedClass, b: LoadedClass): number =>
  (a.settings?.order ?? Infinity) - (b.settings?.order ?? Infinity) || (a.settings?.title ?? a.path).localeCompare(b.settings?.title ?? b.path);

export const buildIndex = (classSources: ClassSource[], cardSources: CardSource[]): CardIndex => {
  const ajv = newAjv();
  const classes = new Map(classSources.map((source) => [source.path, loadClass(ajv, source)]));
  const classPaths = [...classes.keys()];
  const parsed = cardSources.flatMap((source) => {
    const owner = classes.get(ownerOf(classPaths, source.path) ?? "");
    const card = owner === undefined ? null : parseCard(owner, source);
    return card === null ? [] : [card];
  });
  const byId = new Map(parsed.map((card) => [card.id, card]));
  // Two files with one id (two `card new` at once, a copied file): every link to it is ambiguous.
  const twins = (card: Card): string[] => parsed.filter((other) => other.id === card.id && other.path !== card.path)
    .map((other) => `id ${card.id} is also used by ${other.path}`);
  const cards = parsed.map((card) => {
    const owner = classes.get(card.classPath) as LoadedClass;
    return {...card, errors: [...card.errors, ...twins(card), ...linkErrors(card, owner, byId)]};
  }).sort((a, b) => a.path.localeCompare(b.path));
  const sorted = [...classes.values()].sort(byOrder).map(({validate: _validate, ...cardClass}) => cardClass);
  return {classes: sorted, cards};
};
