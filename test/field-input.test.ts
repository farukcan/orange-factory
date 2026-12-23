import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterAll, describe, expect, it, vi} from "vitest";
import type {SchemaProperty} from "../shared/cards.js";
import {FieldInput} from "../web/src/cards/FieldInput.js";
import {I18nProvider} from "../web/src/i18n/context.js";

// The router reads the address when it loads, so these must exist before the imports run.
vi.hoisted(() => {
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined});
  vi.stubGlobal("localStorage", {getItem: () => "en"});
});

/** The comma box turns a list into plain texts, so a list with objects must not get one (JOB-068). */

const render = (property: SchemaProperty, value: unknown): string => renderToStaticMarkup(createElement(I18nProvider, null,
  createElement(FieldInput, {name: "field", property, value, choices: null, note: null, error: null, onChange: () => undefined})));

afterAll(() => vi.unstubAllGlobals());

describe("list field in the card form", () => {
  it.each([
    ["the schema says objects", {type: "array", items: {type: "object"}}, [{title: "A"}, {title: "B"}]],
    ["the schema says objects, no value yet", {type: "array", items: {type: "object"}}, undefined],
    ["only the value has an object", {type: "array"}, ["a", {title: "B"}]],
  ])("is read-only: %s", (_name, property, value) => {
    const html = render(property, value);
    expect(html).toContain("field-readonly");
    expect(html).toContain("Edit in the Raw tab");
    expect(html).not.toContain("<input");
  });

  it.each([[["developer", "qa"], "developer, qa"], [undefined, ""]])("stays a comma box for plain texts: %j", (value, shown) => {
    expect(render({type: "array", items: {type: "string"}}, value)).toContain(`<input type="text" value="${shown}"`);
  });
});
