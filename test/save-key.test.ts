import type {KeyboardEvent} from "react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {onFormSaveKey, onSaveKey} from "../web/src/files/save-key.js";

/** ⌘S / Ctrl+S while a form field has the focus (JOB-112). */

afterEach(() => vi.unstubAllGlobals());

const press = (keys: {metaKey: boolean; ctrlKey: boolean; key: string}, redrawn: boolean): string[] => {
  const calls: string[] = [];
  class Box {
    isConnected = true;
    closest = (selector: string) => (selector === "div.field" ? {querySelector: () => ({focus: () => calls.push("focus the new box")})} : null);
    blur = () => {
      calls.push("blur");
      this.isConnected = !redrawn;
    };
    focus = () => calls.push("focus");
  }
  vi.stubGlobal("HTMLElement", Box);
  vi.stubGlobal("document", {activeElement: new Box()});
  onSaveKey({...keys, preventDefault: () => calls.push("prevent")} as unknown as KeyboardEvent, () => calls.push("save"));
  return calls;
};

describe("the save key in a field", () => {
  it.each([{metaKey: true, ctrlKey: false, key: "s"}, {metaKey: false, ctrlKey: true, key: "S"}])("%j leaves the box, then saves", (keys) => {
    expect(press(keys, false)).toEqual(["prevent", "blur", "focus", "save"]);
  });

  it("focuses the box drawn in its place", () => {
    expect(press({metaKey: true, ctrlKey: false, key: "s"}, true)).toEqual(["prevent", "blur", "focus the new box", "save"]);
  });

  it.each([{metaKey: false, ctrlKey: false, key: "s"}, {metaKey: true, ctrlKey: false, key: "a"}])("%j is left to the browser", (keys) => {
    expect(press(keys, false)).toEqual([]);
  });
});

/** The key with the focus outside every field, e.g. after Enter in a list box (JOB-126). */
describe("the save key outside the fields", () => {
  const pressOver = (own: string | null, open: string[]): string[] => {
    const calls: string[] = [];
    vi.stubGlobal("document", {activeElement: null, querySelectorAll: () => open});
    const event = {metaKey: true, ctrlKey: false, key: "s", preventDefault: () => calls.push("prevent")};
    onFormSaveKey(event, {closest: () => own} as unknown as Element, () => calls.push("save"));
    return calls;
  };

  it.each([
    ["a form on the page", null, [], ["prevent", "save"]],
    ["a form in the open dialog", "form", ["form"], ["prevent", "save"]],
    ["a form whose own question is open", "form", ["form", "question"], ["prevent"]],
    ["a page form under a dialog", null, ["other"], []],
  ])("%s", (_name, own, open, calls) => {
    expect(pressOver(own, open)).toEqual(calls);
  });
});
