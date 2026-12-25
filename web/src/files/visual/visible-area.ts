/**
 * Where the text of an editor can be seen: in what scrolls it (the new card form, else the page),
 * below the bars that stay over it (styles/files.css). Measured on every use: a save's refusal makes them taller.
 */

type Area = {top: number; bottom: number};

const scrollerOf = (dom: Element): Area => dom.closest(".new-card")?.getBoundingClientRect() ?? {top: 0, bottom: window.innerHeight};

/** A body has its own under the file's. */
export const lowestBar = (dom: Element): HTMLElement | null =>
  dom.closest(".card-form, .new-card")?.querySelector<HTMLElement>(".body-bar") ?? dom.closest(".file-viewer")?.querySelector<HTMLElement>(".file-head") ?? null;

export const visibleArea = (dom: Element): Area => {
  const {top, bottom} = scrollerOf(dom);
  return {top: Math.max(top, lowestBar(dom)?.getBoundingClientRect().bottom ?? top), bottom};
};

/** ProseMirror's `scrollThreshold` or `scrollMargin`: `gap` on each side, and the bars. */
export const scrollSides = (dom: Element, gap: number) => ({
  get top(): number {
    return visibleArea(dom).top - scrollerOf(dom).top + gap;
  },
  right: gap, bottom: gap, left: gap,
});
