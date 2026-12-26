import {readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";
import {resolveTheme, themeChoice} from "../web/src/theme";

const bootScript = /<script>([\s\S]*?)<\/script>/.exec(readFileSync(new URL("../web/index.html", import.meta.url), "utf8"))?.[1] ?? "";

/** index.html's before-first-paint script, run against a stored value and an OS setting. */
const booted = (stored: string | null, systemDark: boolean): string => {
  const document = {documentElement: {dataset: {theme: ""}}};
  new Function("localStorage", "matchMedia", "document", bootScript)(
    {getItem: () => stored}, () => ({matches: systemDark}), document,
  );
  return document.documentElement.dataset.theme;
};

describe("theme", () => {
  it("reads an unknown or missing stored value as System", () => {
    expect([null, "", "blue", "system", "light", "dark"].map(themeChoice))
      .toEqual(["system", "system", "system", "system", "light", "dark"]);
  });

  it("follows the OS only under System", () => {
    expect([resolveTheme("system", true), resolveTheme("system", false), resolveTheme("light", true), resolveTheme("dark", false)])
      .toEqual(["dark", "light", "light", "dark"]);
  });

  it("paints first with the same theme the app would choose", () => {
    for (const stored of [null, "blue", "system", "light", "dark"]) {
      for (const systemDark of [true, false]) {
        expect(booted(stored, systemDark)).toBe(resolveTheme(themeChoice(stored), systemDark));
      }
    }
  });
});

/** WCAG contrast of the run output (Commands page) in both themes. */
const css = (path: string): string => readFileSync(new URL(`../web/src/styles/${path}`, import.meta.url), "utf8");
const luminance = (hex: string): number => [1, 3, 5]
  .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

describe("run output colours", () => {
  it("is readable on its own ground in both themes", () => {
    const rule = /\.run-text \{([^}]*)\}/.exec(css("commands.css"))?.[1] ?? "";
    const token = (property: string): string => new RegExp(`(?<![-\\w])${property}: var\\((--[\\w-]+)\\)`).exec(rule)?.[1] ?? "missing";
    const [light = "", dark = ""] = css("theme.css").split(`:root[data-theme="dark"] {`);
    for (const theme of [light, light + dark]) {
      const value = (name: string): string => [...theme.matchAll(new RegExp(`${name}: (#[0-9a-f]{6});`, "g"))].at(-1)?.[1] ?? "";
      const [low, high] = [luminance(value(token("color"))), luminance(value(token("background")))].sort((a, b) => a - b);
      expect((high + 0.05) / (low + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
