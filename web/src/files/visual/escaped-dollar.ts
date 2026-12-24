import {inlineCodeSchema} from "@milkdown/kit/preset/commonmark";
import {$markSchema} from "@milkdown/kit/utils";
import type {Literal} from "mdast";
import type {Handle} from "mdast-util-to-markdown";

/**
 * A "$" that is `\$` in the source (SPEC-005). It looks as any other "$", but is written as `\$` again: without
 * the mark, `\$HOME\\.config:\$PATH` would be taken for a formula when it is written.
 */

export type EscapedDollar = Literal & {type: "escapedDollar"};

declare module "mdast" {
  interface PhrasingContentMap {
    escapedDollar: EscapedDollar;
  }
  interface RootContentMap {
    escapedDollar: EscapedDollar;
  }
}

export const escapedDollarMark = $markSchema("escapedDollar", () => ({
  priority: 110, // inside every other mark: what it writes has no children
  inclusive: false,
  parseDOM: [{tag: "span[data-escaped-dollar]"}],
  toDOM: () => ["span", {"data-escaped-dollar": ""}, 0],
  parseMarkdown: {
    match: ({type}) => type === "escapedDollar",
    runner: (state, node, type) => {
      state.openMark(type).addText(node.value as string).closeMark(type);
    },
  },
  toMarkdown: {
    match: ({type}) => type.name === "escapedDollar",
    runner: (state, mark, node) => {
      state.withMark(mark, "escapedDollar", node.text ?? "");
      return true;
    },
  },
}));

/** Code has no escapes: a "$" that becomes code loses the mark, which would split the code around it. */
export const codeWithoutEscapes = inlineCodeSchema.extendSchema((base) => (ctx) => ({...base(ctx), excludes: "inlineCode escapedDollar"}));

export const writeEscapedDollar: Handle = ({value}: EscapedDollar): string => value.replaceAll("$", "\\$");
