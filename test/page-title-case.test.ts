import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {AgentSkillPage} from "../web/src/agents/AgentSkillPage";
import {I18nProvider} from "../web/src/i18n/context";
import {SessionPage} from "../web/src/pages/SessionPage";

/** A skill, agent or session name in the page title is the project's word: lowercased by CSS on a Turkish panel "UI-KIT" reads "uı-kıt" (JOB-195). */

// The router reads the hash when it is imported.
vi.hoisted(() => vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined}));
vi.mock("../web/src/agents/FrontmatterEditor", () => ({FrontmatterEditor: () => null}));
vi.mock("../web/src/agents/SkillFiles", () => ({SkillFiles: () => null}));
vi.mock("../web/src/files/FileViewer", () => ({FileViewer: () => null}));
vi.mock("../web/src/files/useGuardedOpen", () => ({useGuardedOpen: () => ({selected: null, dialog: null})}));
vi.mock("../web/src/session/SessionView", () => ({SessionView: () => null}));
vi.mock("../web/src/session/RenameDialog", () => ({RenameDialog: () => null}));
vi.mock("../web/src/work/SessionOrigin", () => ({SessionOrigin: () => null}));
vi.mock("../web/src/work/TurnBadge", () => ({TurnBadge: () => null}));
vi.mock("../web/src/session/SessionsContext", () => ({useSessions: () => ({sessions: {reload: () => undefined, data: [{
  sessionId: "s1", title: "UI Incelemesi", source: "panel", worktree: null, firstSeenAt: "2026-01-01T00:00:00Z",
  lastActivityAt: "2026-01-01T00:00:00Z", costUSD: 0, configDir: null, turn: null,
}]}})}));

const render = (node: ReturnType<typeof createElement>): string => {
  vi.stubGlobal("localStorage", {getItem: () => "tr"});
  const html = renderToStaticMarkup(createElement(I18nProvider, {children: node}));
  vi.unstubAllGlobals();
  return html;
};

const heading = (name: string): string => `<h1><span class="as-written">${name}</span></h1>`;

describe("names in the page title on the Turkish panel", () => {
  it("writes a skill name as it is", () => {
    expect(render(createElement(AgentSkillPage, {path: ".claude/skills/UI-KIT/SKILL.md"}))).toContain(heading("UI-KIT"));
  });

  it("writes an agent name as it is", () => {
    expect(render(createElement(AgentSkillPage, {path: ".claude/agents/UI-Expert.md"}))).toContain(heading("UI-Expert"));
  });

  it("writes a session name as it is", () => {
    expect(render(createElement(SessionPage, {sessionId: "s1", focus: null}))).toContain(heading("UI Incelemesi"));
  });
});
