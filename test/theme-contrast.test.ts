import {readFileSync} from "node:fs";
import path from "node:path";
import {describe, expect, it} from "vitest";

const CSS = readFileSync(path.resolve(import.meta.dirname, "..", "web", "src", "styles", "theme.css"), "utf8");

type Tokens = Record<string, string>;

const tokens = (selector: string): Tokens => {
  const block = CSS.split(`${selector} {`)[1]?.split("\n}")[0];
  if (block === undefined) {
    throw new Error(`theme.css has no ${selector} block`);
  }
  return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{3,6})\b/g)].map((match) => [match[1], match[2]]));
};

const luminance = (hex: string): number => {
  const digits = hex.length === 4 ? [...hex.slice(1)].map((digit) => digit + digit) : hex.slice(1).match(/../g) ?? [];
  const [red, green, blue] = digits.map((pair) => parseInt(pair, 16) / 255).map((part) => part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (first: string, second: string): number => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

// Text on a coloured fill must pass WCAG AA (JOB-152): white on the orange fill once read at 3.4:1.
describe("theme contrast", () => {
  const light = tokens(":root");
  const themes: [string, Tokens][] = [["light", light], ["dark", {...light, ...tokens(':root[data-theme="dark"]')}]];
  it.each(themes)("text on orange and red reads in the %s theme", (_, theme) => {
    for (const fill of ["accent", "red"]) {
      expect(contrast(theme[`on-${fill}`], theme[fill]), fill).toBeGreaterThanOrEqual(4.5);
    }
  });
});
