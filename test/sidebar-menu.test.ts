import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect, test, vi} from "vitest";
import {en} from "../web/src/i18n/en";
import {Sidebar} from "../web/src/components/Sidebar";

// Rendering needs only these of the browser; the router and Shortcuts read them.
vi.hoisted(() => {
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => {}});
  vi.stubGlobal("localStorage", {getItem: () => null});
});
vi.mock("../web/src/i18n/context", async () => {
  const {en: t} = await import("../web/src/i18n/en");
  return {LANGS: ["tr", "en"], useI18n: () => ({lang: "en", t, setLang: () => {}})};
});
vi.mock("../web/src/theme", () => ({THEME_CHOICES: [], useThemeChoice: () => ({choice: "system", setChoice: () => {}})}));
vi.mock("../web/src/api", () => ({usePolled: () => ({data: null, error: null, reload: () => {}})}));
vi.mock("../web/src/cards/CardsContext", () => ({useCards: () => ({index: {classes: [], cards: []}, error: null})}));
vi.mock("../web/src/decisions/cards", () => ({pendingHumanDecisions: () => [{}, {}, {}]}));
vi.mock("../web/src/session/SessionsContext", () => ({
  useSessions: () => ({sessions: {data: [], error: null}, permissions: {data: [{sessionId: "a"}], error: null}}),
  liveSessions: () => [],
}));

test("the closed narrow-screen menu button says it is closed and carries the waiting counts", () => {
  const html = renderToStaticMarkup(createElement(Sidebar, {route: {page: "overview"}, project: null}));
  const button = /<button[^>]*menu-toggle[\s\S]*?<\/button>/.exec(html)?.[0] ?? "";
  expect(button).toContain('aria-expanded="false"');
  expect(button).toContain(`title="${en.decisionsWaiting(3)}">3<`);
  expect(button).toContain(`title="${en.permissionsWaiting(1)}">1<`);
});
