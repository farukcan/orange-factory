import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {I18nProvider} from "../web/src/i18n/context";
import {StatusLine} from "../web/src/session/StatusLine";

/** The mode chip is uppercased by CSS: English wording needs lang="en", or a Turkish panel writes "EDİTS" (JOB-185). */

const chip = (permissionMode: string | null): string => {
  vi.stubGlobal("localStorage", {getItem: () => "tr"});
  const status = {cwd: null, gitBranch: null, model: null, contextTokens: null, permissionMode, subagents: [], background: []};
  const html = renderToStaticMarkup(createElement(I18nProvider, {children:
    createElement(StatusLine, {sessionId: "s", configDir: null, status, selected: null, onSelect: () => undefined})}));
  vi.unstubAllGlobals();
  return html.match(/<span class="chip chip-neutral"[^>]*>[^<]*<\/span>/)?.[0] ?? "";
};

describe("permission mode chip on the Turkish panel", () => {
  it.each([["acceptEdits", "accept edits on"], ["bypassPermissions", "bypass permissions on"], ["brandNew", "brandNew mode"]])(
    "marks %s as English", (mode, text) => {
      expect(chip(mode)).toBe(`<span class="chip chip-neutral" lang="en">${text}</span>`);
    });

  it("leaves the unknown mode in the panel's language", () => {
    expect(chip(null)).toBe('<span class="chip chip-neutral">mod bilinmiyor</span>');
  });
});
