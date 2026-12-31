import {describe, expect, it} from "vitest";
import {windowElapsed} from "../web/src/format";

describe("windowElapsed", () => {
  const now = Date.parse("2026-12-31T12:00:00Z");
  const hours = 3600;
  const resetsIn = (seconds: number): string => new Date(now + seconds * 1000).toISOString();

  it.each([
    ["start", 5 * hours, 0],
    ["middle", 2.5 * hours, 2.5 * hours],
    ["end", 0, 5 * hours],
    ["passed reset", -hours, 5 * hours],
    ["reset further off than the window", 6 * hours, 0],
  ])("%s", (_, left, elapsed) => {
    expect(windowElapsed(resetsIn(left), now, 5 * hours)).toBe(elapsed);
  });
});
