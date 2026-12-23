import type {EditorView} from "@milkdown/kit/prose/view";
import {expect, it} from "vitest";
import {handleFloatingKey} from "../web/src/files/visual/toolbar-keys";

/** Stand-ins for the DOM (node has none): a toolbar with three buttons, and what was focused last. */
const setUp = (shown: boolean) => {
  let focused = "";
  const inToolbar = (name: string): HTMLElement => ({
    focus: () => { focused = name; },
    closest: (selector: string) => (selector === ".milkdown-toolbar" ? {} : null),
  }) as unknown as HTMLElement;
  const buttons = ["bold", "italic", "link"].map(inToolbar);
  const text = {closest: () => null} as unknown as Element;
  const host = {querySelectorAll: () => (shown ? buttons : [])} as unknown as Element;
  const view = {focus: () => { focused = "text"; }} as unknown as EditorView;
  const press = (key: string, target: Element): [boolean, string] => {
    focused = "";
    return [handleFloatingKey({key, altKey: key === "F10"}, target, host, view), focused];
  };
  return {buttons, text, press};
};

it("goes to the toolbar with Alt+F10, only when it is shown", () => {
  const shown = setUp(true);
  expect(shown.press("F10", shown.text)).toEqual([true, "bold"]);
  const hidden = setUp(false);
  expect(hidden.press("F10", hidden.text)).toEqual([false, ""]);
});

it("moves around the toolbar with the arrows and back to the text with Esc", () => {
  const {buttons: [bold, italic, link], press} = setUp(true);
  expect(press("ArrowRight", bold)).toEqual([true, "italic"]);
  expect(press("ArrowRight", link)).toEqual([true, "bold"]);
  expect(press("ArrowLeft", bold)).toEqual([true, "link"]);
  expect(press("Escape", italic)).toEqual([true, "text"]);
  expect(press("Enter", italic)).toEqual([false, ""]);
});

it("leaves the keys of the text alone, so Esc there still reaches the dialog", () => {
  const {text, press} = setUp(true);
  expect(press("Escape", text)).toEqual([false, ""]);
  expect(press("ArrowRight", text)).toEqual([false, ""]);
});

it("closes the language list of a code block with Esc, and with Enter on a language", () => {
  const {press} = setUp(false);
  const calls: string[] = [];
  const button = {click: () => calls.push("click"), focus: () => calls.push("focus")};
  const inPicker = (isItem: boolean): Element => ({
    closest: (selector: string) => (selector === ".language-picker" ? {parentElement: {querySelector: () => button}} : null),
    matches: () => isItem,
  }) as unknown as Element;
  expect(press("Enter", inPicker(false))[0]).toBe(false); // in the search box
  expect(calls).toEqual([]);
  expect(press("Enter", inPicker(true))[0]).toBe(true);
  expect(press("Escape", inPicker(false))[0]).toBe(true);
  expect(calls).toEqual(["click", "focus", "click", "focus"]);
});
