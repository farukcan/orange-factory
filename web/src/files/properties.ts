import type {SchemaProperty} from "../../../shared/cards";
import {eolOf, splitMarkdown, withFields, withHead, type Frontmatter} from "../../../shared/markdown";

/** A markdown file open in the visual editor: its frontmatter block as it was, the fields changed since, and its body. Pure. */

export type Fields = Record<string, unknown>;
export type OpenedFile = {head: string; data: Fields; changes: Fields; body: string}; // a change to `undefined` removes the field

const NO_FIELDS = "---\n{}\n---\n"; // what withFields leaves of a block whose last field went

const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);

/** False for what cannot take fields: YAML that is not valid, a list or a single value. */
export const hasRows = (frontmatter: Frontmatter): boolean =>
  frontmatter.kind === "none" || (frontmatter.kind === "data" && (frontmatter.data === null || isFields(frontmatter.data)));

export const openedFile = (text: string): OpenedFile => {
  const {frontmatter, body} = splitMarkdown(text);
  const data = frontmatter.kind === "data" && isFields(frontmatter.data) ? frontmatter.data : {};
  return {head: text.slice(0, text.length - body.length), data, changes: {}, body};
};

/** Always from the block as it was: a field emptied and filled again keeps its place and its comment. */
export const withChange = (file: OpenedFile, name: string, value: unknown): OpenedFile => {
  const others = Object.entries(file.changes).filter(([key]) => key !== name);
  const same = JSON.stringify(value) === JSON.stringify(Object.hasOwn(file.data, name) ? file.data[name] : undefined);
  return {...file, changes: same ? Object.fromEntries(others) : {...file.changes, [name]: value}};
};

export const valuesOf = ({data, changes}: OpenedFile): Fields =>
  Object.fromEntries(Object.entries({...data, ...changes}).filter(([, value]) => value !== undefined));

/** The whole file; the frontmatter stays byte for byte while no field differs. */
export const fileText = ({head, changes, body}: OpenedFile): string => {
  if (Object.keys(changes).length === 0) {
    return withHead(head, body);
  }
  const eol = eolOf(head === "" ? body : head); // withFields sees no body: a first block would come back in LF
  const edited = withFields(head, changes).replace(/\r?\n/g, eol);
  // An empty block goes, unless the body would then be read as one.
  return edited === NO_FIELDS.replaceAll("\n", eol) && splitMarkdown(body).frontmatter.kind === "none" ? body : withHead(edited, body);
};

/** How a field without a schema is edited; a list the comma box would change is read-only. */
export const propertyOf = (value: unknown): SchemaProperty => {
  if (!Array.isArray(value)) {
    return {type: typeof value === "boolean" || typeof value === "number" ? typeof value : "string"};
  }
  if (value.length > 0 && value.every((item) => typeof item === "number")) {
    return {type: "array", items: {type: "number"}};
  }
  return {type: value.every((item) => typeof item === "string" && item !== "" && item.trim() === item) ? "array" : "object"};
};
