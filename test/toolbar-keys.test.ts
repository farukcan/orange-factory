import type {EditorView} from "@milkdown/kit/prose/view";
import {expect, it} from "vitest";
import {closeLeftLanguageList, handleFloatingKey, keepsListFocus} from "../web/src/files/visual/toolbar-keys";

/** Stand-ins for the DOM (node has none): a toolbar with three buttons, and what was focused last. */
const setUp = (shown: boolean, openList: object | null) => {
  let focused = "";
  const inToolbar = (name: string): HTMLElement => ({
    focus: () => { focused = name; },
    closest: (selector: string) => (selector === ".milkdown-toolbar" ? {} : null),
  }) as unknown as HTMLElement;
  const buttons = ["bold", "italic", "link"].map(inToolbar);
  const text = {closest: () => null} as unknown as Element;
  const host = {querySelectorAll: () => (shown ? buttons : []), querySelector: () => openList} as unknown as Element;
  const view = {focus: () => { focused = "text"; }} as unknown as EditorView;
  const press = (key: string, target: Element): [boolean, string] => {
    focused = "";
    return [handleFloatingKey({key, altKey: key === "F10"}, target, host, view), focused];
  };
  return {buttons, text, press};
};

it("goes to the toolbar with Alt+F10, only when it is shown", () => {
  const shown = setUp(true, null);
  expect(shown.press("F10", shown.text)).toEqual([true, "bold"]);
  const hidden = setUp(false, null);
  expect(hidden.press("F10", hidden.text)).toEqual([false, ""]);
});

it("moves around the toolbar with the arrows and back to the text with Esc", () => {
  const {buttons: [bold, italic, link], press} = setUp(true, null);
  expect(press("ArrowRight", bold)).toEqual([true, "italic"]);
  expect(press("ArrowRight", link)).toEqual([true, "bold"]);
  expect(press("ArrowLeft", bold)).toEqual([true, "link"]);
  expect(press("Escape", italic)).toEqual([true, "text"]);
  expect(press("Enter", italic)).toEqual([false, ""]);
});

it("leaves the keys of the text alone, so Esc there still reaches the dialog", () => {
  const {text, press} = setUp(true, null);
  expect(press("Escape", text)).toEqual([false, ""]);
  expect(press("ArrowRight", text)).toEqual([false, ""]);
});

it("closes the language list of a code block with Esc, and with Enter on a language", () => {
  const calls: string[] = [];
  const {press, text} = setUp(false, {click: () => calls.push("click"), focus: () => calls.push("focus")});
  const inPicker = (isItem: boolean): Element => ({closest: () => null, matches: () => isItem}) as unknown as Element;
  expect(press("Enter", inPicker(false))[0]).toBe(false); // in the search box
  expect(calls).toEqual([]);
  expect(press("Enter", inPicker(true))[0]).toBe(true);
  expect(press("Escape", text)[0]).toBe(true); // wherever the focus is
  expect(calls).toEqual(["click", "focus", "click", "focus"]);
});

it("closes the language list when the focus leaves it and its button, but not on a press in it", () => {
  const closedBy = (pressed: boolean, to: "inside" | "outside" | "nowhere"): boolean => {
    let closed = false;
    const tools = {querySelector: (selector: string) =>
      (selector.includes(":active") ? (pressed ? {} : null) : {click: () => { closed = true; }})};
    const part = {closest: () => ({parentElement: tools})} as unknown as Element;
    const outside = {closest: () => null} as unknown as Element;
    closeLeftLanguageList(part, {inside: part, outside, nowhere: null}[to]);
    return closed;
  };
  expect(closedBy(false, "outside")).toBe(true);
  expect(closedBy(false, "inside")).toBe(false);
  expect(closedBy(false, "nowhere")).toBe(false);
  expect(closedBy(true, "outside")).toBe(false);
});

it("keeps the focus on a press in the language list, but lets its search box take it", () => {
  const at = (...inside: string[]): Element => ({closest: (selector: string) => (inside.includes(selector) ? {} : null)}) as unknown as Element;
  expect(keepsListFocus(at(".language-picker"))).toBe(true);
  expect(keepsListFocus(at(".language-picker", "input"))).toBe(false);
  expect(keepsListFocus(at())).toBe(false);
});
