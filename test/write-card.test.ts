import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterAll, describe, expect, it, vi} from "vitest";
import {en} from "../web/src/i18n/en.js";
import {I18nProvider} from "../web/src/i18n/context.js";
import {tr} from "../web/src/i18n/tr.js";
import {CardClassPage} from "../web/src/pages/CardClassPage.js";

// The language is read from the browser when I18nProvider mounts.
vi.hoisted(() => {
  vi.stubGlobal("localStorage", {getItem: () => "en"});
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined});
  vi.stubGlobal("document", {documentElement: {}});
});

vi.mock("../web/src/cards/CardsContext.js", () => {
  const cls = (path: string, role: string | null): object =>
    ({path, settings: {title: path, prefix: "X", views: ["table"], defaultView: "table", role}, schema: {properties: {}, required: []}});
  return {useCards: () => ({index: {classes: [cls("docs/ideas", null), cls("docs/agent-decisions", "agent-decision"), cls("docs/meetings", "meeting")], cards: []}})};
});

afterAll(() => vi.unstubAllGlobals());

/** "Write with an agent" on a class page (JOB-100). */

describe("write a card with an agent", () => {
  it.each([["tr", tr, "İstek: "], ["en", en, "Request: "]])("the %s prompt names the class, its rules and the skill, and ends with the request", (_name, dict, end) => {
    const prompt = dict.writeCardPrompt("docs/ideas");
    expect(prompt).toContain("docs/ideas/index.md");
    expect(prompt).toContain("/of-card");
    expect(prompt.startsWith("/")).toBe(false); // it would run as a slash command
    expect(prompt.endsWith(end)).toBe(true);
  });

  it.each([["docs/ideas", true], ["docs/agent-decisions", false], ["docs/meetings", false]])("the button on %s: %s", (classPath, shown) => {
    const html = renderToStaticMarkup(createElement(I18nProvider, null, createElement(CardClassPage, {classPath, view: null, creating: false})));
    expect(html).toContain(en.newCard);
    expect(html.includes(en.writeCard)).toBe(shown);
  });
});
