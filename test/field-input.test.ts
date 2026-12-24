import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterAll, describe, expect, it, vi} from "vitest";
import type {SchemaProperty} from "../shared/cards.js";
import {isNumberField, isToApply, parseList, parseNumber} from "../web/src/cards/field-value.js";
import {FieldInput, oneLine} from "../web/src/cards/FieldInput.js";
import {I18nProvider} from "../web/src/i18n/context.js";

// The router reads the address when it loads, so these must exist before the imports run.
vi.hoisted(() => {
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined});
  vi.stubGlobal("localStorage", {getItem: () => "en"});
});

/** The comma box turns a list into plain texts, so a list with objects must not get one (JOB-068). */

const render = (property: SchemaProperty, value: unknown): string => renderToStaticMarkup(createElement(I18nProvider, null,
  createElement(FieldInput, {name: "field", property, value, choices: null, note: null, error: null, errorRoom: false, readOnlyHint: "Edit in the Raw tab", onChange: () => undefined})));

afterAll(() => vi.unstubAllGlobals());

describe("number field in the card form", () => {
  it.each([["abc", "abc"], ["1e", "1e"], ["1e999", "1e999"], ["", undefined], ["  ", undefined], ["5", 5], ["0", 0]])("%j is read as %j", (text, value) => {
    expect(parseNumber(text)).toBe(value);
  });

  it.each(["abc", "1e"])("keeps %j in the box with an error under it", (value) => {
    const html = render({type: "integer"}, value);
    expect(html).toContain(`value="${value}"`);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain("This field must be a number");
  });

  it("shows a fraction in a whole number field as an error (JOB-092)", () => {
    expect(render({type: "integer"}, 5.5)).toContain("This field must be a whole number");
    expect(render({type: ["integer", "null"]}, 5.5)).toContain("This field must be a whole number");
  });

  it.each([[true, "5", "5", true, true], [true, "5", "5", false, false], [false, "5", "5", true, false], [true, "6", "5", false, true]])(
    "typed %j, %j over %j, invalid %j: applied %j (JOB-092)", (typed, text, shown, invalid, applied) => {
      expect(isToApply(typed, text, shown, invalid)).toBe(applied);
    });

  it.each<[SchemaProperty, unknown]>([[{type: "number"}, 5.5], [{type: ["integer", "number"]}, 5.5], [{type: "integer"}, 5], [{type: "integer"}, undefined], [{type: ["integer", "string"]}, "abc"], [{enum: ["a"]}, "a"]])(
    "shows no error: %j with %j", (property, value) => {
      expect(render(property, value)).not.toContain("aria-invalid");
    });
});

describe("fields that keep room for the number error", () => {
  it.each<[SchemaProperty, boolean]>([[{type: "integer"}, true], [{type: ["number", "null"]}, true], [{type: ["integer", "string"]}, false],
    [{type: "integer", enum: [1, 2]}, false], [{type: "string"}, false]])("%j: %j", (property, keeps) => {
    expect(isNumberField(property)).toBe(keeps);
  });
});

describe("list field in the card form", () => {
  it.each([
    ["the schema says objects", {type: "array", items: {type: "object"}}, [{title: "A"}, {title: "B"}]],
    ["the schema says objects, no value yet", {type: "array", items: {type: "object"}}, undefined],
    ["only the value has an object", {type: "array"}, ["a", {title: "B"}]],
    ["a text has a comma of its own", {type: "array", items: {type: "string"}}, ["a, b", "c"]],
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

describe("a comma box's text", () => {
  it("is a list of texts, or of numbers when the items are", () => {
    expect(parseList({type: "array"}, " 1, b ,,")).toEqual(["1", "b"]);
    expect(parseList({type: "array", items: {type: "integer"}}, "1, 2")).toEqual([1, 2]);
  });
});

describe("text pasted into a one-line field", () => {
  it.each([["bir\niki", "bir iki"], ["bir\r\n\r\n  iki", "bir iki"], ["\niki", " iki"], ["bir\n", "bir "], ["a  b", "a  b"]])("%j → %j", (pasted, shown) => {
    expect(oneLine(pasted)).toBe(shown);
  });
});

describe("the error's line", () => {
  const field = (error: string | null, errorRoom: boolean): string => renderToStaticMarkup(createElement(I18nProvider, null,
    createElement(FieldInput, {name: "field", property: {type: "string"}, value: "", choices: null, note: null, error, errorRoom, readOnlyHint: "", onChange: () => undefined})));

  it("keeps its place once the error is gone, without marking the field invalid (JOB-075)", () => {
    expect(field("Empty", true)).toContain("Empty</p>");
    expect(field(null, true)).toContain("\u00a0</p>");
    expect(field(null, true)).not.toContain("aria-invalid");
    expect(field(null, false)).not.toContain("<p");
  });
});
