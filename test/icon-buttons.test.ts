import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {NewButton} from "../web/src/components/NewButton";
import {SearchInput} from "../web/src/components/SearchInput";

// The router reads the address when it loads; rendering needs nothing else of the browser.
vi.hoisted(() => vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => {}}));

// The icon rule (MD-038): 14px and aria-hidden, so the name never comes from the drawing.
const ICON = /<svg[^>]*width="14" height="14"[^>]*aria-hidden="true"/;

describe("icon rule", () => {
  it("names the icon-only sidebar button by aria-label and the same title", () => {
    const html = renderToStaticMarkup(createElement(NewButton, {href: "#/sessions", label: "New session"}));
    expect(html).toContain('aria-label="New session" title="New session"');
    expect(html).toMatch(ICON);
  });

  it("keeps the placeholder as the search box's name beside a hidden icon", () => {
    const html = renderToStaticMarkup(createElement(SearchInput, {placeholder: "Search 3 files", value: "", onChange: () => {}}));
    expect(html).toContain('placeholder="Search 3 files"');
    expect(html).toMatch(ICON);
  });
});
