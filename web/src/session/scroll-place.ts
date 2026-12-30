/** Where a scroller stands, as plain numbers: the rules of useFollowBottom, apart from the DOM. */

export type Shape = {scrollTop: number; scrollHeight: number; clientHeight: number};
type Span = {top: number; height: number};

const NEAR_BOTTOM_PX = 80;
// Browsers round a scroll position; a person's scroll is larger.
const ROUNDING_PX = 2;

export const shapeOf = ({scrollTop, scrollHeight, clientHeight}: Shape): Shape => ({scrollTop, scrollHeight, clientHeight});

export const fromBottom = (now: Shape): number => now.scrollHeight - now.scrollTop - now.clientHeight;

export const nearBottom = (now: Shape): boolean => fromBottom(now) < NEAR_BOTTOM_PX;

/** Whether a person scrolled since `settled`: the position changed and the layout, which moves it too, did not. */
export const personMoved = (settled: Shape, now: Shape): boolean =>
  settled.scrollHeight === now.scrollHeight && settled.clientHeight === now.clientHeight
  && Math.abs(now.scrollTop - settled.scrollTop) > ROUNDING_PX;

/** How far to scroll down for `row` to stand in the middle of `area`. */
export const toCentre = (row: Span, area: Span): number => row.top + row.height / 2 - (area.top + area.height / 2);
