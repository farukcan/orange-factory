import {createElement, type ReactElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import type {Card, CardClass} from "../shared/cards";
import type {Recipe} from "../shared/recipes";
import {I18nProvider} from "../web/src/i18n/context";
import {RecipeTable} from "../web/src/commands/RecipeTable";
import {WorkPanel} from "../web/src/work/WorkPanel";

// The router reads the address when it loads; rendering needs nothing else of the browser.
vi.hoisted(() => vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => {}}));
vi.hoisted(() => { vi.stubGlobal("localStorage", {getItem: () => "en"}); });
vi.mock("../web/src/cards/CardsContext", () => ({useCards: () => ({refresh: () => {}})}));
vi.mock("../web/src/session/SessionsContext", () => ({useSessions: () => ({sessions: {data: []}})}));

const render = (element: ReactElement): string => renderToStaticMarkup(createElement(I18nProvider, null, element));

// One primary button per page (MD-041): a row's button and "Start" on a finished card are secondary.
describe("primary button rule", () => {
  it("keeps the run button of every recipe row secondary", () => {
    const recipe = (name: string): Recipe => ({name, doc: null, groups: [], parameters: [], confirm: []}) as unknown as Recipe;
    const html = render(createElement(RecipeTable,
      {recipes: [recipe("build"), recipe("test")], runs: new Map(), actions: {run: async () => true, stop: () => {}, clear: () => {}}}));
    expect(html).toContain("<button");
    expect(html).not.toContain("btn-primary");
  });

  it("makes Start secondary only where the card is at the flow's merge target", () => {
    const cls = {settings: {work: {field: "stage", merge: {check: "shipped"}}}} as unknown as CardClass;
    const panel = (stage: string): string => render(createElement(WorkPanel, {card: {id: "JOB-001", data: {stage}} as unknown as Card, cls}));
    expect(panel("check")).toContain("btn-primary");
    expect(panel("shipped")).not.toContain("btn-primary");
  });
});
