import {describe, expect, it} from "vitest";
import {shortcutFor} from "../web/src/shortcuts/single-key.js";

/** Which key presses are the `/` and `?` shortcuts (JOB-155). */

const plain = {key: "/", defaultPrevented: false, isComposing: false, repeat: false, metaKey: false, ctrlKey: false, altKey: false, target: null};
const inside = (typing: boolean): EventTarget => ({closest: () => (typing ? {} : null)}) as unknown as EventTarget;

describe("a single-key shortcut", () => {
  it("is / or ? outside a text box", () => {
    expect(shortcutFor(plain, false)).toBe("search");
    expect(shortcutFor({...plain, key: "?", target: inside(false)}, false)).toBe("list");
    expect(shortcutFor({...plain, key: "a"}, false)).toBeNull();
  });

  it.each(["defaultPrevented", "isComposing", "repeat", "metaKey", "ctrlKey", "altKey"])("is not with %s", (flag) => {
    expect(shortcutFor({...plain, [flag]: true}, false)).toBeNull();
  });

  it("stays text while typing or under a dialog", () => {
    expect(shortcutFor({...plain, target: inside(true)}, false)).toBeNull();
    expect(shortcutFor(plain, true)).toBeNull();
  });
});
