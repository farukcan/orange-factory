import {createElement, type ReactElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import type {Card, CardClass} from "../shared/cards";
import type {GitStatus} from "../shared/git";
import type {Recipe} from "../shared/recipes";
import {I18nProvider} from "../web/src/i18n/context";
import {BranchBar} from "../web/src/git/BranchBar";
import {CommitBox} from "../web/src/git/CommitBox";
import type {GitActions} from "../web/src/git/useGitActions";
import {RecipeTable} from "../web/src/commands/RecipeTable";
import {ReviewActions} from "../web/src/work/ReviewActions";
import {WorkPanel} from "../web/src/work/WorkPanel";

// The router reads the address when it loads; rendering needs nothing else of the browser.
vi.hoisted(() => vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => {}}));
vi.hoisted(() => { vi.stubGlobal("localStorage", {getItem: () => "en"}); });
vi.mock("../web/src/cards/CardsContext", () => ({useCards: () => ({refresh: () => {}})}));
vi.mock("../web/src/session/SessionsContext", () => ({useSessions: () => ({sessions: {data: []}})}));
const work = vi.hoisted((): {info: unknown} => ({info: null})); // what GET /api/work/:id answered
vi.mock("../web/src/api", async (original) => ({...await original<object>(), usePolled: () => ({data: work.info, error: null, reload: () => {}})}));

vi.mock("../web/src/session/SessionFields", () => ({useSessionFields: () => ({view: null, settings: () => ({})})}));

const render = (element: ReactElement): string => renderToStaticMarkup(createElement(I18nProvider, null, element));

// One primary button per page (KNW-004).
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
    const panel = (stage: string): string =>
      render(createElement(WorkPanel, {card: {id: "JOB-001", data: {stage}} as unknown as Card, cls, dirty: false}));
    expect(panel("check")).toContain("btn-primary");
    expect(panel("shipped")).not.toContain("btn-primary");
  });

  it("leaves Start secondary while Save is pending and on a card with a role", () => {
    const card = {id: "JOB-001", data: {}} as unknown as Card;
    const panel = (role: string | null, dirty: boolean): string =>
      render(createElement(WorkPanel, {card, cls: {settings: {role}} as unknown as CardClass, dirty}));
    expect(panel(null, false)).toContain("btn-primary");
    expect(panel(null, true)).not.toContain("btn-primary");
    expect(panel("human-decision", false)).not.toContain("btn-primary");
  });

  it("gives the Git page's orange button to Commit when something is staged, else to Push", () => {
    const actions = {busy: false, fire: () => {}, call: async () => {}, report: () => {}} as unknown as GitActions;
    const classOf = (html: string, label: string): string => html.match(new RegExp(`class="([^"]*)"[^>]*>${label}`))?.[1] ?? "";
    const bar = (staged: string | null): string => render(createElement(BranchBar, {
      status: {branch: {name: "main", upstream: "origin/main", ahead: 1, behind: 0}, changes: [{path: "a", staged}]} as unknown as GitStatus,
      actions, onPush: () => {}, onBranch: () => {},
    }));
    expect(classOf(bar("M"), "Push")).toBe("btn");
    expect(classOf(bar(null), "Push")).toBe("btn btn-primary");
    expect(render(createElement(CommitBox, {stagedCount: 1, actions}))).toContain("btn-primary");
    expect(render(createElement(CommitBox, {stagedCount: 0, actions}))).not.toContain("btn-primary");
  });

  it("gives the orange button to finishing a cut-off merge or discard, unless Save is pending", () => {
    const card = {id: "JOB-001", data: {}} as unknown as Card;
    const primaries = (dirty: boolean): string[] => [...render(createElement(WorkPanel, {card, cls: {settings: {role: null}} as unknown as CardClass, dirty}))
      .matchAll(/class="btn btn-primary"[^>]*>(.*?)<\/button>/g)].map((match) => match[1] ?? "");
    for (const unfinished of ["merge", "discard"]) {
      work.info = {unfinished, open: false};
      expect(primaries(false)).toHaveLength(1);
      expect(primaries(false)[0]).not.toBe("Start");
      expect(primaries(true)).toHaveLength(0);
    }
    work.info = null;
  });

  it("gives the review's orange button to Send back while the note has text, else to Merge", () => {
    const cls = {path: "docs/jobs", settings: {}, schema: {properties: {qa: {enum: ["passed", "failed"]}}}} as unknown as CardClass;
    // A disabled one is grey, not orange: only enabled ones count.
    const primaries = (qa: string): string[] => [...render(createElement(ReviewActions,
      {card: {id: "JOB-001", data: {qa}} as unknown as Card, cls, sessions: [], root: "/r", stamp: "", onClose: () => {}}))
      .matchAll(/class="btn btn-primary">(.*?)<\/button>/g)].map((match) => match[1] ?? "");
    work.info = {base: "main", unfinished: null, secured: false, mainBranch: "main", onOwnBranch: true, conflicts: []};
    // A failed QA pre-fills the note; a passed one leaves it empty.
    expect(primaries("failed")).toEqual(["Send back"]);
    expect(primaries("passed")).toHaveLength(1);
    expect(primaries("passed")[0]).toContain("Merge");
    work.info = null;
  });
});
