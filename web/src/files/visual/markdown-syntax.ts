import {remarkStringifyOptionsCtx} from "@milkdown/kit/core";
import type {Ctx} from "@milkdown/kit/ctx";
import {codeBlockSchema} from "@milkdown/kit/preset/commonmark";
import type {Parents} from "mdast";
import {defaultHandlers, type Handle, type State} from "mdast-util-to-markdown";
import {writeEscapedDollar} from "./escaped-dollar";
import {writeFormulas} from "./math-escapes";

/**
 * What Crepe's markdown writer would get wrong in our files (SPEC-005): it escapes `[[CARD-ID]]` and
 * `[!NOTE]`, writes "<br />" for an empty paragraph, and drops what follows the language on a code fence.
 * Also the blank lines around a body, which it does not keep. Pure but for the editor config it is given.
 */

// The writer's own output: "\[\[SPEC-012]]", inside a link text "\[\[SPEC-012\]\]".
const ESCAPED_CARD = /\\\[\\\[([A-Z][A-Z0-9]*-\d+)\\?\]\\?\]/g;
// Not before ":", where the bare form would start a link definition.
const ESCAPED_ALERT = /\\\[(![A-Za-z]+)\](?!:)/g;

export const unescaped = (written: string): string => written.replace(ESCAPED_CARD, "[[$1]]").replace(ESCAPED_ALERT, "[$1]");

// Milkdown writes an empty paragraph as "<br />", which the preview shows as text. Only one between top-level
// blocks, or after other content of a footnote, can go: an empty task ("- [ ]") would read back as text, two
// lists without it as one list (`bulletLastUsed` is set right after a list), and a footnote that starts with
// a blank line loses the rest. `indexStack[1]` is the paragraph's place in the footnote.
const isBlankLine = (value: string, parent: Parents | undefined, {stack, indexStack, bulletLastUsed}: State): boolean => {
  const isDroppable = stack[0] === "paragraph" || (stack[0] === "footnoteDefinition" && stack[1] === "paragraph" && indexStack[1]! > 0);
  return value === "<br />" && parent?.type === "paragraph" && parent.children.length === 1 && isDroppable && bulletLastUsed === undefined;
};

export const keepReferences = (ctx: Ctx): void => ctx.update(remarkStringifyOptionsCtx, (options) => {
  const text = options.handlers?.text;
  if (!text) {
    throw new Error("Milkdown's markdown writer has no text handler to wrap");
  }
  const writeText = writeFormulas(text);
  // An image's alt and a link's title are not text nodes. `peek` tells the writer what they start with.
  const {html, image, link} = defaultHandlers;
  return {...options, handlers: {
    ...options.handlers,
    html: Object.assign((...[node, parent, state]: Parameters<Handle>) => isBlankLine(node.value, parent, state) ? "" : html(node), {peek: html.peek}),
    escapedDollar: writeEscapedDollar,
    text: (...args) => unescaped(writeText(...args)),
    image: Object.assign((...args: Parameters<typeof image>) => unescaped(image(...args)), {peek: image.peek}),
    link: Object.assign((...args: Parameters<typeof link>) => unescaped(link(...args)), {peek: link.peek}),
  }};
});

/** The code block with the rest of its fence line (`ts title="a.ts"`) kept, also through copy and paste. */
export const codeBlockWithMeta = codeBlockSchema.extendSchema((base) => (ctx) => {
  const schema = base(ctx);
  return {
    ...schema,
    attrs: {...schema.attrs, meta: {default: null, validate: "string|null"}},
    parseDOM: [{
      tag: "pre",
      preserveWhitespace: "full",
      getAttrs: (dom) => ({language: dom.dataset.language ?? "", meta: dom.dataset.meta ?? null}),
    }],
    toDOM: ({attrs}) => ["pre", {"data-language": attrs.language, "data-meta": attrs.meta}, ["code", 0]],
    parseMarkdown: {
      match: ({type}) => type === "code",
      runner: (state, node, type) => {
        state.openNode(type, {language: node.lang ?? "", meta: node.meta ?? null});
        if (typeof node.value === "string" && node.value !== "") {
          state.addText(node.value);
        }
        state.closeNode();
      },
    },
    toMarkdown: {
      match: (node) => node.type.name === "code_block",
      runner: (state, node) => {
        state.addNode("code", undefined, node.textContent, {lang: node.attrs.language, meta: node.attrs.meta});
      },
    },
  };
});

export type BodyParts = {lead: string; core: string; tail: string; eol: string};

/**
 * A body and the blank lines around it; the first line's indentation stays with the body. The parts of a
 * CRLF body have LF, which is all the editor writes; one that mixes both keeps its line endings as they are.
 * `fileEol` is the file's line ending, for a body without a line break of its own.
 */
export const bodyParts = (body: string, fileEol: string): BodyParts => {
  const ownEol = /(?<!\r)\n/.test(body) ? "\n" : "\r\n";
  const eol = body.includes("\n") ? ownEol : fileEol;
  const text = body.replaceAll(eol, "\n");
  const lead = /^(?:[ \t]*\r?\n)*/.exec(text)?.[0] ?? "";
  const core = text.slice(lead.length).trimEnd();
  return {lead, core, tail: text.slice(lead.length + core.length), eol};
};

/** The whole body again, from what the editor wrote for its core; an empty body gets a final newline. */
export const joinedBody = ({lead, core, tail, eol}: BodyParts, written: string): string =>
  (written === core ? lead + core + tail : lead + written.replace(/[\r\n]+$/, "") + (core === "" ? "\n" : tail)).replaceAll("\n", eol);
