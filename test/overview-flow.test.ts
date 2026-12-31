import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {Help} from "../web/src/components/ui";
import {en} from "../web/src/i18n/en";
import {OverviewSessions} from "../web/src/pages/OverviewSessions";

// The router reads the address when it loads; rendering needs nothing else of the browser.
vi.hoisted(() => vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => {}}));
vi.mock("../web/src/i18n/context", async () => {
  const {en: t} = await import("../web/src/i18n/en");
  return {useI18n: () => ({lang: "en", t, setLang: () => {}})};
});
const state = vi.hoisted((): {sessions: unknown[]} => ({sessions: []}));
vi.mock("../web/src/session/SessionsContext", () => ({
  useSessions: () => ({sessions: {data: state.sessions}, permissions: {data: []}}),
  liveSessions: (all: {liveness: string}[]) => all.filter((session) => session.liveness !== "inactive"),
  SessionsError: () => null,
}));
vi.mock("../web/src/pages/AccountLimits", () => ({AccountLimits: () => null}));

const overview = (liveness: string): string => {
  state.sessions = [{sessionId: "a", title: "A", liveness, costUSD: 1}];
  return renderToStaticMarkup(createElement(OverviewSessions));
};

describe("overview", () => {
  it("shows the live sessions section only while a session is live", () => {
    expect(overview("inactive")).not.toContain(en.liveSessions(0));
    expect(overview("inactive")).not.toContain("panel-section");
    expect(overview("panel_running")).toContain(en.liveSessions(1));
  });

  it("repeats no spend total of the Spend page", () => {
    expect(overview("panel_running")).not.toContain(en.totalNote);
  });
});

describe("Help", () => {
  it("is a named button that toggles its popover", () => {
    const html = renderToStaticMarkup(createElement(Help, {label: "About", text: "Long text"}));
    const target = /popoverTarget="([^"]+)"/i.exec(html)?.[1];
    expect(target).toBeDefined();
    expect(html).toContain('aria-label="About"');
    expect(html).toContain(`<p id="${target}" popover="auto"`);
  });
});
