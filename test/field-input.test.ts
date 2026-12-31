import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterAll, describe, expect, it, vi} from "vitest";
import type {SchemaProperty} from "../shared/cards.js";
import {isToApply, parseList, parseNumber, takesNumbers} from "../web/src/cards/field-value.js";
import {FieldInput} from "../web/src/cards/FieldInput.js";
import {OnBlur, type Invalid} from "../web/src/cards/OnBlur.js";
import {dropOneLine, oneLine} from "../web/src/cards/one-line.js";
import {dateTime} from "../web/src/format.js";
import {I18nProvider} from "../web/src/i18n/context.js";

// The router reads the address when it loads, so these must exist before the imports run.
vi.hoisted(() => {
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined});
  vi.stubGlobal("localStorage", {getItem: () => "en"});
});

/** The comma box turns a list into plain texts, so a list with objects must not get one (JOB-068). */

const render = (property: SchemaProperty, value: unknown): string => renderToStaticMarkup(createElement(I18nProvider, null,
  createElement(FieldInput, {name: "field", property, value, choices: null, note: null, error: null, errorRoom: false, readOnlyHint: "Edit in the Raw tab", onChange: () => undefined, onTyping: () => undefined})));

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

describe("text not applied yet in a number or list box (JOB-107)", () => {
  const bad: Invalid = {"aria-invalid": true, "aria-describedby": "error"};

  it.each<[string, Invalid, string, boolean]>([["5", null, "59", true], ["5", null, "5", false], ["5", bad, "5", true], ["a, b", null, "a, b,", true], ["5", null, "", true]])(
    "%j (invalid %j) with %j typed: waiting %j, and not once the box is left", (value, invalid, text, waiting) => {
      const onTyping = vi.fn();
      const parse = vi.fn();
      let box: ReturnType<typeof OnBlur> | null = null;
      const Probe = () => (box = OnBlur({value, invalid, parse, onTyping}));
      renderToStaticMarkup(createElement(Probe));
      const {onInput, onBlur} = box!.props;
      onInput({currentTarget: {value: text}});
      expect(onTyping.mock.calls).toEqual([[waiting]]);
      expect(parse).not.toHaveBeenCalled();
      onBlur({target: {value: text}});
      expect(onTyping).toHaveBeenLastCalledWith(false);
      expect(parse.mock.calls).toEqual(waiting ? [[text]] : []);
    });
});

describe("fields that keep room for the number error", () => {
  it.each<[SchemaProperty, boolean]>([[{type: "integer"}, true], [{type: ["number", "null"]}, true], [{type: ["integer", "string"]}, false],
    [{type: "integer", enum: [1, 2]}, false], [{type: "string"}, false],
    [{type: "array", items: {type: "integer"}}, true], [{type: "array", items: {type: "string"}}, false], [{type: "array"}, false]])("%j: %j", (property, keeps) => {
    expect(takesNumbers(property)).toBe(keeps);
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

  it("shows objects as a numbered list with every key, not as JSON (JOB-149)", () => {
    const html = render({type: "array", items: {type: "object"}}, [{title: "A", pros: ["fast"], cons: ["dear"], media: ["a.png"]}, {name: "B", meta: {size: 2}, toString: "x", extra: []}, {title: 7}]);
    expect(html).toContain("<ol");
    expect(html).not.toContain("<label");
    expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/[{}[\]]|&quot;/);
    ["<strong>A</strong>", "fast", "dear", "a.png", 'title="toString">to string<', ">extra<", ">name<", "B", ">size<", "2", ">pro<", ">con<", ">title<", "7"].forEach((part) => expect(html).toContain(part));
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

describe("a list of numbers in the card form (JOB-110)", () => {
  const INTEGERS: SchemaProperty = {type: "array", items: {type: "integer"}};
  const NUMBERS: SchemaProperty = {type: "array", items: {type: "number"}};

  it.each<[SchemaProperty, string, string]>([[INTEGERS, "1, 2.5", "Use only whole numbers"], [INTEGERS, "1, x", "Use only numbers"], [NUMBERS, "2.5, x", "Use only numbers"]])(
    "%j with %j: %s", (property, text, message) => {
      const html = render(property, parseList(property, text));
      expect(html).toContain(`value="${text}"`);
      expect(html).toContain('aria-invalid="true"');
      expect(html).toContain(message);
    });

  it.each<[SchemaProperty, string]>([[INTEGERS, "1, 2"], [INTEGERS, ""], [NUMBERS, "2.5"], [{type: "array", items: {type: "string"}}, "1, x"]])(
    "shows no error: %j with %j", (property, text) => {
      expect(render(property, parseList(property, text))).not.toContain("aria-invalid");
    });
});

describe("text pasted into a one-line field", () => {
  it.each([["bir\niki", "bir iki"], ["bir\r\n\r\n  iki", "bir iki"], ["\niki", " iki"], ["bir\n", "bir "], ["a  b", "a  b"]])("%j → %j", (pasted, shown) => {
    expect(oneLine(pasted)).toBe(shown);
  });
});

describe("text dropped into a one-line field (JOB-094)", () => {
  /** The text the field inserts itself; `null`: the drop is left to the browser. */
  const drop = (data: string, before: string[]): string | null => {
    const field = new EventTarget();
    const execCommand = vi.fn();
    vi.stubGlobal("document", {execCommand});
    dropOneLine(field as HTMLTextAreaElement);
    before.forEach((type) => field.dispatchEvent(new Event(type)));
    const event = Object.assign(new Event("beforeinput", {cancelable: true}), {inputType: "insertFromDrop", data});
    field.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(execCommand.mock.calls.length === 1);
    return execCommand.mock.calls[0]?.[2] ?? null;
  };

  it.each<[string, string, string[], string | null]>([
    ["from elsewhere", "bir\niki", [], "bir iki"],
    ["one line", "bir", [], null],
    ["from the field itself", "bir\niki", ["dragstart"], null],
    ["from elsewhere, after a drag of its own", "bir\niki", ["dragstart", "dragend"], "bir iki"],
  ])("%s", (_name, data, before, inserted) => {
    expect(drop(data, before)).toBe(inserted);
  });
});

describe("the error's line", () => {
  const field = (error: string | null, errorRoom: boolean): string => renderToStaticMarkup(createElement(I18nProvider, null,
    createElement(FieldInput, {name: "field", property: {type: "string"}, value: "", choices: null, note: null, error, errorRoom, readOnlyHint: "", onChange: () => undefined, onTyping: () => undefined})));

  it("keeps its place once the error is gone, without marking the field invalid (JOB-075)", () => {
    expect(field("Empty", true)).toContain("Empty</p>");
    expect(field(null, true)).toContain("\u00a0</p>");
    expect(field(null, true)).not.toContain("aria-invalid");
    expect(field(null, false)).not.toContain("<p");
  });
});

describe("a time in the card form (JOB-172)", () => {
  it("keeps the stored text in the box and shows the readable time beside the name", () => {
    const stored = "2026-12-26T20:24:09.545+03:00";
    const html = render({type: "string", format: "date-time"}, stored);
    expect(html).toContain(`>${stored}</textarea>`);
    expect(html).toContain(`<span class="mono-id"> · ${dateTime(stored, "en-GB")}</span>`);
  });
});
