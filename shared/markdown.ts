import {isMap, isScalar, isSeq, parse, parseDocument, type Tags} from "yaml";

/**
 * A markdown file's YAML frontmatter split from its body, and edits to either part. Pure. Agents,
 * skills and cards all open with one; a block that is not valid YAML is reported, never dropped.
 */

export type Frontmatter =
  | {kind: "none"}
  | {kind: "data"; raw: string; data: unknown}
  | {kind: "invalid"; raw: string; error: string};

export type SplitMarkdown = {frontmatter: Frontmatter; body: string};

// "---" on the first line, the closing "---" on a line of its own (CRLF files included).
const BLOCK = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export const splitMarkdown = (text: string): SplitMarkdown => {
  const match = BLOCK.exec(text);
  if (match === null) {
    return {frontmatter: {kind: "none"}, body: text};
  }
  const raw = match[1];
  const body = text.slice(match[0].length);
  try {
    return {frontmatter: {kind: "data", raw, data: parse(raw) as unknown}, body};
  } catch (error) {
    return {frontmatter: {kind: "invalid", raw, error: error instanceof Error ? error.message : String(error)}, body};
  }
};

export const isMarkdown = (path: string): boolean => /\.(md|markdown)$/i.test(path);

/** The line ending `text` uses, read from its first line; LF when it has no line break. */
export const eolOf = (text: string): string => /\r?\n/.exec(text)?.[0] ?? "\n";

// A number read from the text is written as it was: 2^53 and up would come back rounded.
const numbersAsWritten = (tags: Tags): Tags => tags.map((tag) =>
  typeof tag === "object" && /:(int|float)$/.test(tag.tag) && tag.collection === undefined
    ? {...tag, stringify: (node, ...rest) => node.source ?? tag.stringify?.(node, ...rest) ?? String(node.value)}
    : tag);

/**
 * `text` with frontmatter fields set (`undefined` removes one), keeping comments, field order, line
 * endings and the body as they are. Throws on frontmatter that is not valid YAML: rewriting it would lose it.
 */
export const withFields = (text: string, fields: Record<string, unknown>): string => {
  const match = BLOCK.exec(text);
  const doc = parseDocument(match === null ? "" : match[1], {customTags: numbersAsWritten});
  if (doc.errors.length > 0) {
    throw new Error(`frontmatter is not valid YAML: ${doc.errors[0].message}`);
  }
  for (const [name, value] of Object.entries(fields)) {
    // By its own node: a name such as 2024 or true is not a text in YAML.
    const key: unknown = (isMap(doc.contents) ? doc.contents.items.find((pair) => isScalar(pair.key) && String(pair.key.value) === name)?.key : null) ?? name;
    const before = doc.get(key, true);
    if (value === undefined) {
      doc.delete(key);
    } else if (Array.isArray(value) && isSeq(before) && before.items.length > 0) {
      // Within the old list: its comments and its [a, b] or "- a" style stay.
      const old = [...before.items];
      before.items = value.map((item: unknown) => {
        const at = old.findIndex((node) => isScalar(node) && node.value === item);
        return at < 0 ? doc.createNode(item) : old.splice(at, 1)[0];
      });
    } else {
      if (isScalar(before)) {
        delete before.source; // set() keeps the node, and its old text with it
      }
      doc.set(key, value);
    }
  }
  // The YAML writer only knows LF; a \r inside a value is written escaped.
  const head = `---\n${doc.toString({lineWidth: 0, flowCollectionPadding: false})}---\n`.replaceAll("\n", eolOf(text));
  return head + (match === null ? text : text.slice(match[0].length));
};

/** A frontmatter block (or nothing) and a body as one text; a file may end right at the closing "---". */
export const withHead = (head: string, body: string): string => head + (head === "" || head.endsWith("\n") || body === "" ? "" : eolOf(head)) + body;

/** `text` with its body replaced; the frontmatter block stays byte for byte. */
export const withBody = (text: string, body: string): string => {
  const match = BLOCK.exec(text);
  return match === null ? body : withHead(match[0], body);
};
