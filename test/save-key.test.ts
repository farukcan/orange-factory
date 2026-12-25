import type {KeyboardEvent} from "react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {onSaveKey} from "../web/src/files/save-key.js";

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
