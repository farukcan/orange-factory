import {describe, expect, it} from "vitest";
import type {CardClass} from "../shared/cards";
import type {SessionSummary} from "../shared/sessions";
import {en} from "../web/src/i18n/en";
import {pageTitle} from "../web/src/page-title";

describe("tab title", () => {
  it("names the page and the project", () => {
    expect(pageTitle({page: "decisions"}, en, [], [], "shop")).toBe(`${en.navDecisions} · shop`);
    expect(pageTitle({page: "card", id: "JOB-1"}, en, [], [], "shop")).toBe("JOB-1 · shop");
    expect(pageTitle({page: "session", id: "abcdef123456", focus: null}, en, [], [], "shop")).toBe(`${en.sessionLabel("abcdef12")} · shop`);
  });

  it("takes a session's name and a class's title once they are loaded", () => {
    const session = {sessionId: "abc", title: "Fix login"} as SessionSummary;
    const cls = {path: "docs/jobs", settings: {title: "Jobs"}} as CardClass;
    expect(pageTitle({page: "session", id: "abc", focus: null}, en, [], [session], "shop")).toBe("Fix login · shop");
    expect(pageTitle({page: "cards", classPath: "docs/jobs", view: null, creating: false}, en, [cls], [], "shop")).toBe("Jobs · shop");
  });

  it("names a skill by its folder and an agent by its file", () => {
    expect(pageTitle({page: "agent", path: "~/.claude/skills/review/SKILL.md"}, en, [], [], "shop")).toBe("review · shop");
    expect(pageTitle({page: "agent", path: "~/.claude/agents/qa.md"}, en, [], [], "shop")).toBe("qa · shop");
  });

  it("falls back to the app name until the project loads", () => {
    expect(pageTitle({page: "missing", hash: "#/x"}, en, [], [], null)).toBe("Orange Factory");
  });
});
