import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterAll, describe, expect, it, vi} from "vitest";
import {I18nProvider} from "../web/src/i18n/context.js";
import type {Fields} from "../web/src/files/properties.js";
import {PropertyRows} from "../web/src/files/PropertyRows.js";

// The language is read from the browser when I18nProvider mounts.
vi.hoisted(() => {
  vi.stubGlobal("localStorage", {getItem: () => "en"});
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined});
  vi.stubGlobal("document", {documentElement: {}});
});

vi.mock("../web/src/cards/CardsContext.js", () => ({
  useCards: () => ({index: {
    classes: [{path: "docs/jobs", settings: {relations: {plan: "docs/plans"}},
      schema: {required: [], properties: {status: {enum: ["todo", "done"]}, created: {type: "string", format: "date"}, plan: {type: "string"}}}}],
    cards: [{id: "JOB-001", path: "docs/jobs/JOB-001-a.md", classPath: "docs/jobs"}, {id: "PLAN-001", path: "docs/plans/PLAN-001-b.md", classPath: "docs/plans", title: "Plan"}],
  }}),
}));

afterAll(() => vi.unstubAllGlobals());

/** The property rows of a file: from the class's schema for a card, from the values for the rest (JOB-088). */

const rows = (path: string, values: Fields): Record<string, string> => {
  const html = renderToStaticMarkup(createElement(I18nProvider, null,
    createElement(PropertyRows, {path, values, onChange: () => undefined, onTyping: () => undefined, onSave: () => undefined})));
  return Object.fromEntries(html.split('<div class="property-row" data-name="').slice(1).map((row) => [row.slice(0, row.indexOf('"')), row]));
};

describe("property rows", () => {
  it("of a card come from its schema, the empty fields and the relation's cards too", () => {
    const card = rows("docs/jobs/JOB-001-a.md", {status: "todo", extra: 5});
    expect(Object.keys(card)).toEqual(["status", "created", "plan", "extra"]);
    expect(card.status).toContain('<option value="0" selected="">todo</option>');
    expect(card.created).toContain('type="date"');
    expect(card.plan).toContain("PLAN-001 · Plan");
    expect(card.extra).toContain('value="5"');
  });

  it("offer to remove only the fields the file has", () => {
    const card = rows("docs/jobs/JOB-001-a.md", {status: "todo"});
    expect(card.status).toContain("property-remove");
    expect(card.created).not.toContain("property-remove");
  });

  it("of any other file come from its values; an object is read-only", () => {
    const other = rows("notes/a.md", {status: "todo", ok: true, obj: {a: 1}});
    expect(Object.keys(other)).toEqual(["status", "ok", "obj"]);
    expect(other.status).toContain("<textarea");
    expect(other.ok).toContain('type="checkbox"');
    expect(other.obj).toContain("field-readonly");
  });
});
