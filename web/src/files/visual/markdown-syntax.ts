import {remarkStringifyOptionsCtx} from "@milkdown/kit/core";
import type {Ctx} from "@milkdown/kit/ctx";
import {codeBlockSchema} from "@milkdown/kit/preset/commonmark";
import {gfmTaskListItemToMarkdown} from "mdast-util-gfm-task-list-item";
import {defaultHandlers, type Handle} from "mdast-util-to-markdown";
import {isBlankLine, joinBlankLine} from "./blank-line";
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

export const keepReferences = (ctx: Ctx): void => ctx.update(remarkStringifyOptionsCtx, (options) => {
  const text = options.handlers?.text;
  if (!text) {
    throw new Error("Milkdown's markdown writer has no text handler to wrap");
  }
  const writeText = writeFormulas(text);
  // Ours replaces GFM's paragraph handler, which writes the check of a task.
  const paragraph = gfmTaskListItemToMarkdown().handlers!.paragraph!;
  // An image's alt and a link's title are not text nodes. `peek` tells the writer what they start with.
  const {image, link} = defaultHandlers;
  return {...options, join: [...(options.join ?? []), joinBlankLine], handlers: {
    ...options.handlers,
    paragraph: (...[node, parent, state, info]: Parameters<Handle>) => isBlankLine(node, parent) ? "" : paragraph(node, parent, state, info),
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
