import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect, it, vi} from "vitest";
import {MarkdownPreview} from "../web/src/files/preview/MarkdownPreview";

// The preview's imports reach for the window as they load.
vi.hoisted(() => vi.stubGlobal("window", {addEventListener: () => {}, location: {hash: ""}}));
vi.mock("../web/src/i18n/context", async () => {
  const {en: t} = await import("../web/src/i18n/en");
  return {useI18n: () => ({lang: "en", t})};
});

it("Preview draws a tight item of a footnote list without a paragraph (JOB-201)", () => {
  const text = "T[^1]\n\n[^1]: n\n\n    - a\n\n    > q";
  expect(renderToStaticMarkup(createElement(MarkdownPreview, {path: "a.md", text, onOpen: null}))).toContain("<li>a</li>");
});
