import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {beforeEach, expect, it, vi} from "vitest";
import type {GitChange} from "../shared/git";
import type {WorkInfo} from "../shared/work";
import {tr} from "../web/src/i18n/tr";
import {WorkPlace, type Place} from "../web/src/work/WorkPlace";

/** When the start dialog says which files stay behind; test/left-behind.test.ts checks which files those are. */

const git = vi.hoisted(() => ({changes: [] as GitChange[], error: null as string | null}));
vi.mock("../web/src/api", () => ({usePolled: () => ({data: git.error === null ? {changes: git.changes} : null, error: git.error})}));
vi.mock("../web/src/cards/CardsContext", () => ({useCards: () => ({index: {classes: [{path: "docs/jobs"}]}})}));
vi.mock("../web/src/i18n/context", () => ({useI18n: () => ({t: tr})}));

const INFO: WorkInfo = {root: "/p", path: "/w/JOB-001", branch: "of/JOB-001", base: "main", open: false, setup: null, createsHome: false, blocked: null, unfinished: null};
const TITLE = tr.worktreeLeftBehind.replaceAll("'", "&#x27;");
const changed = (path: string): GitChange => ({path, origPath: null, staged: null, unstaged: "M", conflicted: false});
const html = (place: Place, open: boolean): string =>
  renderToStaticMarkup(createElement(WorkPlace, {cardId: "JOB-001", info: {...INFO, open}, place, onPlace: () => undefined}));

beforeEach(() => {
  git.changes = [changed("code.ts"), changed("docs/jobs/JOB-001-a.md")];
  git.error = null;
});

it("lists the files and links to the Git page for a new worktree", () => {
  const page = html("worktree", false);
  expect(page).toContain(TITLE);
  expect(page).toContain("<code>code.ts</code>");
  expect(page).not.toContain("JOB-001-a.md");
  // A new tab: the message typed in the dialog must survive.
  expect(page).toMatch(/<a href="#\/git" target="_blank"/);
});

it.each<[string, Place, boolean]>([["an open worktree", "worktree", true], ["the main folder", "main", false]])("lists nothing for %s", (_name, place, open) => {
  const page = html(place, open);
  expect(page).not.toContain("code.ts");
  expect(page).not.toContain("#/git");
});

it("shows neither title nor link when only cards changed", () => {
  git.changes = [changed("docs/jobs/JOB-001-a.md")];
  const page = html("worktree", false);
  expect(page).not.toContain(TITLE);
  expect(page).not.toContain("#/git");
});

it("shows a failed git status instead of passing for a clean folder", () => {
  git.error = "git status timed out";
  expect(html("worktree", false)).toContain("git status timed out");
});
