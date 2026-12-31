import {describe, expect, it} from "vitest";
import {percent} from "../web/src/format";

describe("percent", () => {
  it("puts the sign where the language does", () => {
    expect(percent(5, 0, "tr-TR")).toBe("%5");
    expect(percent(5, 0, "en-GB")).toBe("5%");
    expect(percent(12.34, 1, "tr-TR")).toBe("%12,3");
  });
});
