/** Where a link's preview goes on the screen. Pure; pixels. */

const WIDTH = 420;
const HEIGHT = 320;
const GAP = 6; // to the link
const EDGE = 8; // to the window

type Size = {width: number; height: number};
type Line = {left: number; top: number; bottom: number};
export type PeekPlace = {left: number; top?: number; bottom?: number; width: number; maxHeight: number};

/** Below the link, or above it when only that side has the room; never past the window's edges. */
export const peekPlace = (link: Line, view: Size): PeekPlace => {
  const width = Math.min(WIDTH, view.width - 2 * EDGE);
  const left = Math.max(EDGE, Math.min(link.left, view.width - width - EDGE));
  const below = view.height - link.bottom - GAP - EDGE;
  const above = link.top - GAP - EDGE;
  return below >= HEIGHT || below >= above
    ? {left, width, top: link.bottom + GAP, maxHeight: Math.min(HEIGHT, below)}
    : {left, width, bottom: view.height - link.top + GAP, maxHeight: Math.min(HEIGHT, above)};
};
