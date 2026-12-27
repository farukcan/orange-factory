import {expect, test} from "vitest";
import {peekPlace} from "../web/src/files/preview/peek-place";

const view = {width: 1000, height: 800};

test("a link's preview opens below it, above it near the bottom", () => {
  expect(peekPlace({left: 100, top: 80, bottom: 100}, view)).toEqual({left: 100, width: 420, top: 106, maxHeight: 320});
  expect(peekPlace({left: 100, top: 700, bottom: 720}, view)).toEqual({left: 100, width: 420, bottom: 106, maxHeight: 320});
});

test("it stays inside the window", () => {
  expect(peekPlace({left: 900, top: 80, bottom: 100}, view).left).toBe(572);
  expect(peekPlace({left: 200, top: 80, bottom: 100}, {width: 390, height: 800})).toMatchObject({left: 8, width: 374});
  // Neither side has the full height: the larger one, cut to its room.
  expect(peekPlace({left: 0, top: 180, bottom: 200}, {width: 1000, height: 400})).toEqual({left: 8, width: 420, top: 206, maxHeight: 186});
});
