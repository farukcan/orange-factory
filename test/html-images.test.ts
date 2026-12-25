import type {Root, RootContent} from "mdast";
import {fromMarkdown} from "mdast-util-from-markdown";
import {afterAll, beforeAll, describe, expect, it, vi} from "vitest";
import {remarkHtmlImages} from "../web/src/files/preview/htmlImages";

/** Node has no DOMParser: enough of it for the plain double-quoted attributes used here. */
class FakeDomParser {
  parseFromString(html: string): {querySelector: () => {getAttribute: (name: string) => string | null}} {
    return {querySelector: () => ({getAttribute: (name) => new RegExp(`\\s${name}="([^"]*)"`).exec(html)?.[1] ?? null})};
  }
}

const shown = (markdown: string): RootContent[] => {
  const tree: Root = fromMarkdown(markdown);
  remarkHtmlImages()(tree);
  return tree.children;
};

const image = (url: string, alt: string) => ({type: "image", url, alt});

describe("remarkHtmlImages", () => {
  beforeAll(() => void vi.stubGlobal("DOMParser", FakeDomParser));
  afterAll(() => void vi.unstubAllGlobals());

  it("shows a tag on its own line as a paragraph with the image", () => {
    expect(shown('<img width="9" alt="a > b" src="https://x.test/a" />')).toEqual([
      {type: "paragraph", children: [image("https://x.test/a", "a > b")]}]);
  });

  it("shows a tag inside a sentence", () => {
    expect(shown('see <img src="a.png"> here')).toMatchObject([
      {type: "paragraph", children: [{type: "text", value: "see "}, image("a.png", ""), {type: "text", value: " here"}]}]);
  });

  it("keeps the HTML around the tag as text", () => {
    expect(shown('<p align="center">\n<img src="a.png">\n</p>')).toEqual([{type: "paragraph", children: [
      {type: "html", value: '<p align="center">\n'}, image("a.png", ""), {type: "html", value: "\n</p>"}]}]);
  });

  it.each(["<!-- <img src=\"a.png\"> -->", "<img alt=\"no source\">", "<script>alert(1)</script>", "`<img src=\"a.png\">`"])("leaves %s alone", (markdown) => {
    expect(shown(markdown)).toEqual(fromMarkdown(markdown).children);
  });
});
