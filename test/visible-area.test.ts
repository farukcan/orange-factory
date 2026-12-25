import {afterEach, beforeEach, expect, test, vi} from "vitest";
import {scrollSides, visibleArea} from "../web/src/files/visual/visible-area";

/** The text's place on the screen, without a DOM: elements that only know their box and what is around them. */

type Box = {top: number; bottom: number};
const element = (box: Box, bars: Record<string, Box>) => ({
  getBoundingClientRect: () => box,
  querySelector: (selector: string) => (selector in bars ? element(bars[selector], {}) : null),
});
const inside = (around: Record<string, ReturnType<typeof element>>): Element =>
  ({closest: (selectors: string) => selectors.split(", ").map((selector) => around[selector]).find(Boolean) ?? null}) as unknown as Element;

const page = {top: -900, bottom: 5000};
const head = {".file-head": {top: 0, bottom: 53}};

beforeEach(() => vi.stubGlobal("window", {innerHeight: 800}));
afterEach(() => vi.unstubAllGlobals());

test("a file's text shows below the file's bar", () => {
  expect(visibleArea(inside({".file-viewer": element(page, head)}))).toEqual({top: 53, bottom: 800});
});

test("a card's body shows below its own bar, which is under the file's", () => {
  const dom = inside({".file-viewer": element(page, head), ".card-form": element(page, {".body-bar": {top: 53, bottom: 93}})});
  expect(visibleArea(dom)).toEqual({top: 93, bottom: 800});
});

test("the new card form scrolls its text itself", () => {
  const dom = inside({".new-card": element({top: 67, bottom: 712}, {".body-bar": {top: 67, bottom: 107}})});
  expect(visibleArea(dom)).toEqual({top: 107, bottom: 712});
  expect(scrollSides(dom, 5)).toEqual({top: 45, right: 5, bottom: 5, left: 5});
});

test("a bar scrolled out of the area covers nothing", () => {
  expect(visibleArea(inside({".file-viewer": element(page, {".file-head": {top: -200, bottom: -147}})})).top).toBe(0);
});
