import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {Sidebar} from "../web/src/components/Sidebar";
import {PageHead} from "../web/src/components/ui";

// The router reads the address when it loads; rendering needs nothing else of the browser.
vi.hoisted(() => vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => {}}));

// MD-041: pages carry an icon, never a number. The stubs keep the providers' requests out of the render.
vi.mock("../web/src/cards/CardsContext", () => ({useCards: () => ({index: null, error: null})}));
vi.mock("../web/src/session/SessionsContext", () => ({
  liveSessions: () => [], useSessions: () => ({sessions: {data: null}, permissions: {data: null}}),
}));
vi.mock("../web/src/i18n/context", async () => {
  const {tr} = await import("../web/src/i18n/tr");
  return {LANGS: ["tr", "en"], useI18n: () => ({lang: "tr", t: tr, setLang: () => {}})};
});
vi.mock("../web/src/components/SessionCounts", () => ({SessionCounts: () => null}));
vi.mock("../web/src/components/GitCount", () => ({GitCount: () => null}));
vi.mock("../web/src/components/ThemeToggle", () => ({ThemeToggle: () => null}));
vi.mock("../web/src/shortcuts/Shortcuts", () => ({Shortcuts: () => null}));

describe("page menu", () => {
  it("shows a hidden 14px icon and only the name on every page link", () => {
    const html = renderToStaticMarkup(createElement(Sidebar, {route: {page: "overview"}, project: null}));
    const links = [...html.matchAll(/<a href="#\/[a-z]*"[^>]*>(.*?)<\/a>/g)].map((match) => match[1] ?? "");
    expect(links).toHaveLength(10);
    for (const link of links) {
      expect(link).toMatch(/<svg[^>]*width="14" height="14"[^>]*aria-hidden="true"/);
      expect(link.replace(/<[^>]*>/g, "")).not.toMatch(/\d|\//);
    }
  });

  it("puts nothing above a title without a path", () => {
    const html = renderToStaticMarkup(createElement(PageHead, {label: null, title: "Git", actions: null}));
    expect(html).toContain("<h1>Git</h1>");
    expect(html).not.toContain('class="label"');
  });
});
