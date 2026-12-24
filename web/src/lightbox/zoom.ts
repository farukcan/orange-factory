/**
 * Zoom and pan as plain numbers. A view places the image's top-left corner at (x, y) in stage
 * pixels and scales it by `scale` around that corner (CSS `translate(x, y) scale(s)`, origin 0 0).
 */

export type Size = {width: number; height: number};
export type Point = {x: number; y: number};
export type View = {scale: number; x: number; y: number};

const MAX_SCALE = 20;
// Rounding only: a wheel step of a slow trackpad is about 1.001 and must still count as zooming in.
const FIT_TOLERANCE = 1 + 1e-6;

export const centred = (stage: Size, image: Size, scale: number): View => ({
  scale,
  x: (stage.width - image.width * scale) / 2,
  y: (stage.height - image.height * scale) / 2,
});

/** The view CSS gives a fitted image: contained, centred and never enlarged. */
export const fitView = (stage: Size, image: Size): View =>
  centred(stage, image, Math.min(stage.width / image.width, stage.height / image.height, 1));

/** Scales by `factor` while the image point under `at` (stage pixels) stays where it is. */
export const zoomAt = (view: View, at: Point, factor: number): View => {
  const scale = Math.min(MAX_SCALE, view.scale * factor);
  const ratio = scale / view.scale;
  return {scale, x: at.x - (at.x - view.x) * ratio, y: at.y - (at.y - view.y) * ratio};
};

// Centred while it is smaller than the stage; larger, its edges never come inside the stage's.
const heldAxis = (stage: number, image: number, at: number): number =>
  image <= stage ? (stage - image) / 2 : Math.min(0, Math.max(stage - image, at));

/** A view the stage may show: null (fitted) when it is no larger than the fit, else kept in reach of the stage. */
export const settle = (stage: Size, image: Size, view: View): View | null =>
  view.scale <= fitView(stage, image).scale * FIT_TOLERANCE ? null : {
    scale: view.scale,
    x: heldAxis(stage.width, image.width * view.scale, view.x),
    y: heldAxis(stage.height, image.height * view.scale, view.y),
  };
