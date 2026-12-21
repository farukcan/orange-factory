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
