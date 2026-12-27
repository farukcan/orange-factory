import {readFileSync} from "node:fs";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {I18nProvider} from "../web/src/i18n/context";
import {ToolCard} from "../web/src/session/timeline/ToolCard";

/** A running tool call must be told apart without colour or blinking: by its shape and in words. */

const css = readFileSync(new URL("../web/src/styles/session.css", import.meta.url), "utf8");
const tool = {kind: "tool" as const, id: "t1", at: "2026-12-27T00:00:00Z", tool: "Bash", input: {command: "sleep 9"}};

describe("running tool call", () => {
  it("is a disc, not the square of a finished one", () => {
    expect(css).toMatch(/\.tl-running \.tl-dot, \.tl-working \.tl-dot \{[^}]*border-radius: 50%/);
    expect(css).not.toMatch(/\n\.tl-dot \{[^}]*border-radius/);
  });

  it("says it in text a screen reader gets", () => {
    vi.stubGlobal("localStorage", {getItem: () => "tr"});
    const html = renderToStaticMarkup(createElement(I18nProvider, {children: createElement(ToolCard, {call: {tool, result: null}})}));
    vi.unstubAllGlobals();
    expect(html).toContain(">çalışıyor</span>");
  });
});
