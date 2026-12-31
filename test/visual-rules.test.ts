import {readFileSync, readdirSync} from "node:fs";
import path from "node:path";
import {describe, expect, it} from "vitest";

// KNW-004, the rules CSS and imports can show: no coloured or 2px+ left edge (border or inset shadow), no sparkle icon.
// shortcut: the four-value `border-color` shorthand is not parsed; add it when one appears.
const SRC = path.resolve(import.meta.dirname, "..", "web", "src");
const files = (ending: RegExp): [string, string][] => readdirSync(SRC, {recursive: true, encoding: "utf8"})
  .filter((name) => ending.test(name))
  .map((name) => [name, readFileSync(path.join(SRC, name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")]);

const NEUTRAL = /var\(--(line|control-line|alu|alu-dark|cell)\)|transparent/;

/** A left border may only be a neutral 1px rule (or none at all). */
const isLeftAccent = (property: string, value: string): boolean => {
  if (property === "border-width") {
    const left = value.split(/\s+/)[3]; // top right bottom left
    return left !== undefined && !/^(0|1px)$/.test(left);
  }
  if (!/^border-(left|inline-start|inline)(-width|-color)?$/.test(property) || /^(0|none)\b/.test(value)) {
    return false;
  }
  if (property.endsWith("-width")) {
    return value !== "1px";
  }
  return !NEUTRAL.test(value) || (!property.endsWith("-color") && !/(^|\s)1px(\s|$)/.test(value));
};

/** An inset shadow shifted to the right draws a left stripe. Custom properties are checked too (--active-mark). */
const isLeftShadow = (value: string): boolean => value.split(/,(?![^(]*\))/)
  .some((shadow) => /\binset\b/.test(shadow) && parseFloat(shadow.replace(/\binset\b/, "").trim()) > 0);

const leftAccents = (css: string): string[] => [...css.matchAll(/([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)]
  .filter(([, property = "", value = ""]) => isLeftAccent(property, value.trim()) || isLeftShadow(value))
  .map(([declaration]) => declaration);

describe("visual rules", () => {
  it("catches the shorthands that reach the left edge", () => {
    expect(leftAccents("a { border-width: 1px 1px 1px 4px; border-inline: 3px solid var(--accent); }")).toHaveLength(2);
    expect(leftAccents("a { border-width: 1px 0 0 1px; border-inline: 1px solid var(--line); }")).toEqual([]);
  });

  it.each(files(/\.css$/))("%s has no left accent", (_, css) => {
    expect(leftAccents(css)).toEqual([]);
  });

  it("imports no sparkle icon", () => {
    expect(files(/\.tsx?$/).filter(([, code]) => /\bSparkles?\b[^;]*from "lucide-react"/.test(code)).map(([name]) => name)).toEqual([]);
  });
});
