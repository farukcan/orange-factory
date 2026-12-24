import {$remark} from "@milkdown/kit/utils";
import type {Nodes, Parents, PhrasingContent, Text} from "mdast";
import type {CompileContext, Extension} from "mdast-util-from-markdown";
import type {Handle} from "mdast-util-to-markdown";
import type {} from "./escaped-dollar"; // the mdast type of an escaped dollar

/**
 * Backslashes in a formula (SPEC-005). Markdown reads the `\{` of `$\{x\}$` as an escaped "{" and drops the
 * backslash, which changes the formula. Here the text of a formula keeps it, and it is written back as it is.
 * Past 100 lines on purpose: the reader and the writer must agree on what a formula is.
 */

// $$…$$, or $…$ as Pandoc reads it, so that "$5 and $6" is none. The first branch steps over escapes outside
// formulas; "\0" (never in markdown) stands for what is not text, which a formula does not cross.
const FORMULA = /\\[^\0]|\$\$(?:\\[^\0]|[^$\\\0])+\$\$|\$(?![\s$])(?:\\[^\0]|[^$\\\0])+(?<!\s)\$(?!\d)/g;
// LaTeX's own escapes, but where the markdown writer may have put the backslash itself: "\_" not inside a
// word, "\&" before a letter, "\#" at a line start. Those are read as before, and written again.
const LATEX_ESCAPE = /\\(?:[{}\\,;!%$|'"^/]|:(?!\/)|&(?![#A-Za-z])|(?<!^\\)[#>]|(?<=[\p{L}\p{N}]\\)_(?=[\p{L}\p{N}]))/gmu;
const ESCAPE = /\\[!-/:-@[-`{-~]/g;

/** Where `text` has an `escape` that is in a formula. */
const formulaEscapes = (text: string, escape: RegExp): number[] =>
  [...text.matchAll(FORMULA)].filter(([match]) => match.startsWith("$"))
    .flatMap(({0: formula, index}) => [...formula.matchAll(escape)].map((found) => index + found.index));

/**
 * `value` with the backslashes it had in the source before `offsets`, where they belong to a formula. A "$" that
 * was escaped outside one is "\0".
 */
const withFormulaEscapes = (value: string, offsets: number[]): string => {
  const pieces = [0, ...offsets].map((from, index) => value.slice(from, offsets[index]));
  const inFormula = new Set(formulaEscapes(pieces.join("\\"), LATEX_ESCAPE));
  const textWith = (kept: Set<number>): string => pieces.map((piece, index) => {
    // In the source, the nth backslash has n others before it.
    if (index > 0 && kept.has(offsets[index - 1]! + index - 1)) {
      return `\\${piece}`;
    }
    return index > 0 ? piece.replace(/^\$/, "\0") : piece;
  }).join("");
  const text = textWith(inFormula);
  // The writer sees only this text. Where it finds other formulas (`\\$HOME and \\$PATH`), it would escape the
  // backslashes again on every edit.
  return formulaEscapes(text, LATEX_ESCAPE).length === inFormula.size ? text : textWith(new Set());
};

/** `text` as nodes, with each "\0" of `value` an escaped dollar. */
const nodesOf = (text: Text, value: string): PhrasingContent[] =>
  value.split(/(\0)/).filter((piece) => piece !== "")
    .map((piece) => piece === "\0" ? {type: "escapedDollar", value: "$", position: text.position} : {...text, value: piece});

/** Notes the escapes of each text while markdown is read, and puts back those of formulas once it is whole. */
const readEscapes = (): Extension => {
  const noted = new Map<Text, {parent: Parents; start: number; offsets: number[]}>();
  return {
    exit: {
      characterEscapeValue(this: CompileContext, token) {
        const text = this.stack.at(-1);
        // In a table "\|" is the table's own escape: the writer puts it back.
        if (text?.type === "text" && !(this.sliceSerialize(token) === "|" && this.stack.some(({type}) => type === "tableCell"))) {
          const note = noted.get(text) ?? {parent: this.stack.at(-2) as Parents, start: text.position!.start.offset!, offsets: []};
          noted.set(text, {...note, offsets: [...note.offsets, text.value.length]});
        }
        this.config.exit.data!.call(this, token);
      },
    },
    transforms: [(): undefined => {
      for (const [text, {parent, start, offsets}] of noted) {
        // A task's text loses its first space after it is read.
        const cut = text.position!.start.offset! - start;
        const value = withFormulaEscapes(text.value, offsets.map((offset) => offset - cut));
        const siblings: Nodes[] = parent.children;
        siblings.splice(siblings.indexOf(text), 1, ...nodesOf(text, value));
      }
      noted.clear();
    }],
  };
};

export const mathEscapes = $remark("mathEscapes", () => function () {
  const data = this.data();
  // First, as GFM's own transform splits texts at links.
  data.fromMarkdownExtensions = [readEscapes(), ...(data.fromMarkdownExtensions ?? [])];
});

/** Where `node` has escapes in a formula, which may span the lines (each its own text) around it. */
const escapesOf = (node: Text, parent: Parents | undefined): number[] => {
  const siblings: Nodes[] = parent?.children ?? [node];
  const texts = siblings.map((sibling) => sibling.type === "text" ? sibling.value : "\0");
  const start = texts.slice(0, siblings.indexOf(node)).join("").length;
  return formulaEscapes(texts.join(""), ESCAPE).map((at) => at - start).filter((at) => at >= 0 && at < node.value.length);
};

/** The text writer `text`, but for the escapes in formulas: those are written as they are. */
export const writeFormulas = (text: Handle): Handle => (node: Text, parent, state, info) => {
  const escapes = node.value.includes("\\") ? escapesOf(node, parent) : [];
  if (escapes.length === 0) {
    return text(node, parent, state, info);
  }
  return [...escapes, node.value.length].map((end, index) => {
    const start = index === 0 ? 0 : escapes[index - 1]! + 2;
    const piece: Text = {type: "text", value: node.value.slice(start, end)};
    // Milkdown's writer treats the last text of a block in its own way.
    const around = parent?.children.at(-1) === node ? {...parent, children: [piece]} as Parents : parent;
    const written = text(piece, around, state, {
      ...info,
      before: index === 0 ? info.before : node.value.charAt(start - 1),
      after: index === escapes.length ? info.after : "\\",
    });
    return written + node.value.slice(end, end + 2);
  }).join("");
};
