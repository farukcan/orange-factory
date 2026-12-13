import type {Root} from "mdast";
import {describe, expect, it} from "vitest";
import {remarkWikiLinks} from "../web/src/files/preview/wikiLinks";

describe("remarkWikiLinks", () => {
  it("links [[ID]] in prose, leaves code and existing links alone", () => {
    const tree: Root = {type: "root", children: [
      {type: "paragraph", children: [{type: "text", value: "see [[SPEC-012]] and [[FEAT-1]]."}, {type: "inlineCode", value: "[[SPEC-9]]"}]},
      {type: "code", value: "[[SPEC-8]]"},
      {type: "paragraph", children: [{type: "link", url: "x", children: [{type: "text", value: "[[SPEC-7]]"}]}]},
    ]};
    remarkWikiLinks()(tree);
    expect(tree.children[0]).toEqual({type: "paragraph", children: [
      {type: "text", value: "see "},
      {type: "link", url: "#/card/SPEC-012", children: [{type: "text", value: "SPEC-012"}]},
      {type: "text", value: " and "},
      {type: "link", url: "#/card/FEAT-1", children: [{type: "text", value: "FEAT-1"}]},
      {type: "text", value: "."},
      {type: "inlineCode", value: "[[SPEC-9]]"},
    ]});
    expect(tree.children.slice(1)).toEqual([
      {type: "code", value: "[[SPEC-8]]"},
      {type: "paragraph", children: [{type: "link", url: "x", children: [{type: "text", value: "[[SPEC-7]]"}]}]},
    ]);
  });
});
