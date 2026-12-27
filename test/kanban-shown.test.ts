import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import type {Card, CardClass, CardSchema} from "../shared/cards";
import {Kanban} from "../web/src/cards/views/Kanban";
import {en} from "../web/src/i18n/en";

vi.mock("../web/src/i18n/context", async () => {
  const {en: t} = await import("../web/src/i18n/en");
  return {useI18n: () => ({lang: "en", t})};
});
vi.mock("../web/src/cards/CardsContext", () => ({useCards: () => ({refresh: async () => {}})}));
// Both read the browser's window as they load.
vi.mock("../web/src/router", () => ({cardHref: (id: string) => `#/card/${id}`, sessionHref: (id: string) => `#/session/${id}`}));
vi.mock("../web/src/work/MoveStartDialog", () => ({MoveStartDialog: () => null}));
vi.mock("../web/src/session/SessionsContext", () => ({useSessions: () => ({sessions: {data: []}})}));

const cls = {path: "docs/jobs", settings: {work: null}} as unknown as CardClass;
const schema = {properties: {status: {enum: ["todo", "done"]}}} as unknown as CardSchema;

/** `count` done cards, oldest first: JOB-1 is the oldest. */
const doneCards = (count: number): Card[] => Array.from({length: count}, (_, index) => ({
  id: `JOB-${index + 1}`, path: `docs/jobs/JOB-${index + 1}.md`, title: "card", data: {status: "done"}, errors: [],
  modifiedAt: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
}) as unknown as Card);

const render = (count: number): string => renderToStaticMarkup(createElement(Kanban, {cls, cards: doneCards(count), schema, field: "status"}));
const shownIds = (html: string): string[] => [...html.matchAll(/data-path="docs\/jobs\/(JOB-\d+)\.md"/g)].map((match) => match[1] ?? "");

describe("a long kanban column (JOB-148)", () => {
  it("shows its 20 newest cards, the total in its head and a button for the rest", () => {
    const html = render(21);
    expect(shownIds(html)).toEqual(Array.from({length: 20}, (_, index) => `JOB-${21 - index}`));
    expect(html).toContain("<span>done</span><span>21</span>");
    expect(html).toContain(en.showAllCards(21));
  });

  it("has no button at exactly 20 cards", () => {
    const html = render(20);
    expect(shownIds(html)).toHaveLength(20);
    expect(html).not.toContain("kanban-more");
  });
});
