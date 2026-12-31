import type {Nodes} from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import {unified} from "unified";
import {describe, expect, it} from "vitest";
import {remarkFootnoteIndent} from "../web/src/files/footnote-indent";

/** Each list and item in reading order, true where it is loose. */
const spreads = (node: Nodes): boolean[] => [
  ...(node.type === "list" || node.type === "listItem" ? [node.spread ?? false] : []),
  ...("children" in node ? node.children.flatMap(spreads) : []),
];
const read = (markdown: string): boolean[] => spreads(unified().use(remarkParse).use(remarkGfm).use(remarkFootnoteIndent).parse(markdown));
const inFootnote = (markdown: string): string => `T[^1]\n\n[^1]: n\n\n${markdown.replace(/^(?=.)/gm, "    ")}`;

describe("lists of a footnote", () => {
  it("are tight with one blank line before a quote (JOB-201)", () => {
    expect(read(inFootnote("- a\n\n> q"))).toEqual([false, false]);
  });

  // The same lists outside a footnote are read right.
  it.each(["- a\n\n> q", "- a\n- b\n\n> q", "- a\n  - b\n\n> q", "- a\n  > x\n\n> q", "1. a\n\n```\nq\n```", "- a\n\n\n> q", "- a\n\n- b\n\n> q", "- a\n\n- b\n\np",
    "- a\n\n  b\n\n> q", "- a\n\n  - b\n- c\n\n> q", "> - a\n>\n> > q", "- a\n\n[^2]: m"])("are read as they are elsewhere: %j", (markdown) => {
    expect(read(inFootnote(markdown))).toEqual(read(markdown));
  });
});
