import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterAll, beforeEach, describe, expect, it, vi} from "vitest";
import {I18nProvider} from "../web/src/i18n/context.js";
import {FileBody} from "../web/src/files/FileBody.js";
import type {FileEditor} from "../web/src/files/useFileEditor.js";

// The language is read from the browser when I18nProvider mounts.
vi.hoisted(() => {
  vi.stubGlobal("localStorage", {getItem: () => "en"});
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined});
  vi.stubGlobal("document", {documentElement: {}});
});

const saves = vi.hoisted(() => [] as Array<() => void>);
vi.mock("../web/src/files/useSaveKey.js", () => ({useSaveKey: (_form: unknown, save: () => void) => saves.push(save)}));
vi.mock("../web/src/cards/CardsContext.js", () => ({useCards: () => ({index: null})}));

afterAll(() => vi.unstubAllGlobals());
beforeEach(() => saves.splice(0));

/** ⌘S / Ctrl+S in Files and the raw tab, wherever the focus is (JOB-128): static render, so only the wiring. */

const save = (mode: "source" | "preview" | "visual", dirty: boolean, busy: boolean): number => {
  const run = vi.fn(async () => undefined);
  const editor = {view: {kind: "text", path: "notes.md", tooLarge: false}, docKey: 0, text: "---\na: 1\n---\n", dirty, busy, run} as unknown as FileEditor;
  renderToStaticMarkup(createElement(I18nProvider, null,
    createElement(FileBody, {editor, mode, reveal: null, onOpen: () => undefined})));
  saves.forEach((each) => each()); // in the browser only the one whose box is drawn answers the key
  return run.mock.calls.length;
};

describe("the save key of a file", () => {
  it.each([["source", 1], ["preview", 1], ["visual", 2]] as const)("%s mode saves a changed file", (mode, boxes) => {
    expect(save(mode, true, false)).toBe(boxes);
  });

  it.each([[false, false], [true, true]])("dirty %s, busy %s: nothing to send", (dirty, busy) => {
    expect(save("source", dirty, busy)).toBe(0);
  });
});
