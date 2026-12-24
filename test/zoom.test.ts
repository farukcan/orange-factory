import {expect, it} from "vitest";
import {centred, fitView, settle, zoomAt} from "../web/src/lightbox/zoom";

const stage = {width: 1000, height: 500};
const large = {width: 4000, height: 1000};
const small = {width: 100, height: 100};

it("fits a large image in the stage and leaves a small one at its own size", () => {
  expect(fitView(stage, large)).toEqual({scale: 0.25, x: 0, y: 125});
  expect(fitView(stage, small)).toEqual({scale: 1, x: 450, y: 200});
});

it("keeps the point under the cursor in place while zooming, up to the limit", () => {
  const at = {x: 300, y: 200};
  const before = fitView(stage, large);
  const after = zoomAt(before, at, 4);
  expect((at.x - after.x) / after.scale).toBeCloseTo((at.x - before.x) / before.scale);
  expect((at.y - after.y) / after.scale).toBeCloseTo((at.y - before.y) / before.scale);
  expect(zoomAt(before, at, 1e6).scale).toBe(20);
});

it("goes back to fitted at the fit's size or below, but not on a slow wheel step up", () => {
  const fit = fitView(stage, large);
  const middle = {x: 500, y: 250};
  expect(settle(stage, large, zoomAt(zoomAt(fit, middle, 1.25), middle, 1 / 1.25))).toBeNull();
  expect(settle(stage, large, zoomAt(fit, middle, 0.5))).toBeNull();
  expect(settle(stage, small, centred(stage, small, 1))).toBeNull();
  expect(settle(stage, large, zoomAt(fit, middle, 1.0008))).not.toBeNull();
});

it("stops a pan at the image's edges and centres the axis that fits", () => {
  expect(settle(stage, large, {scale: 1, x: 90, y: -900})).toEqual({scale: 1, x: 0, y: -500});
  expect(settle(stage, large, {scale: 0.4, x: -9999, y: 70})).toEqual({scale: 0.4, x: -600, y: 50});
});
