import {useLayoutEffect, useRef, useState, type MouseEvent, type RefObject} from "react";
import {fromBottom, nearBottom, personMoved, shapeOf, toCentre, type Shape} from "./scroll-place";

/**
 * A scroller that keeps its place while its size or content changes. That place is the bottom: each
 * change of `signature` (what the scroller shows, e.g. event counts) scrolls down, until you scroll
 * up; `jump` resumes following. Or, from `hold` until what it returns is called (or `jump`), the row
 * `selector` finds, in the middle until you scroll; the bottom is not followed meanwhile.
 * Past 100 lines on purpose: the handlers share the refs that say which place is kept.
 */

export type FollowBottom = {
  scroller: RefObject<HTMLDivElement | null>;
  following: boolean;
  onScroll: () => void;
  onClick: (event: MouseEvent) => void;
  jump: () => void;
  hold: (selector: string) => () => void;
};

export const useFollowBottom = (signature: string): FollowBottom => {
  const scroller = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);
  // What `following` says, at once: a resize can arrive before React has rendered it.
  const follows = useRef(true);
  const held = useRef(false);
  // The held row while it keeps its place; null once a person scrolls.
  const row = useRef<string | null>(null);
  // How the scroller stood when it last took its place, and how far above the bottom a person then left it.
  const settled = useRef<Shape | null>(null);
  const gap = useRef(0);
  // Whether the last scroll ended near the bottom, held or not: what leaving a held row goes back to.
  const atBottom = useRef(true);
  // Where the scroller was last: only a move up from there is someone leaving the bottom.
  const lastTop = useRef(0);
  const follow = (value: boolean): void => {
    follows.current = value && !held.current;
    setFollowing(follows.current);
  };
  const toGap = (element: HTMLElement): void => {
    element.scrollTop = element.scrollHeight - element.clientHeight - gap.current;
    lastTop.current = element.scrollTop;
    settled.current = shapeOf(element);
  };
  const toBottom = (): void => {
    gap.current = 0;
    if (scroller.current !== null) {
      toGap(scroller.current);
    }
  };
  const toRow = (element: HTMLElement, selector: string): void => {
    const found = element.querySelector(selector);
    if (found !== null) {
      element.scrollTop += toCentre(found.getBoundingClientRect(), element.getBoundingClientRect());
      settled.current = shapeOf(element);
    }
  };
  useLayoutEffect(() => {
    const element = scroller.current;
    if (element === null) {
      return;
    }
    if (follows.current) {
      toBottom();
    }
    // No scroll event says that the scroller shrank (message box, status line, attachments) or that what
    // it shows grew later (markdown that renders after its event).
    const resized = new ResizeObserver(() => {
      if (follows.current) {
        toGap(element);
      } else if (row.current !== null) {
        toRow(element, row.current);
      }
    });
    [element, ...element.children].forEach((watched) => resized.observe(watched));
    return () => resized.disconnect();
  }, [signature, following]);
  const onScroll = (): void => {
    const element = scroller.current;
    if (element === null) {
      return;
    }
    if (settled.current !== null && personMoved(settled.current, element)) {
      row.current = null;
      gap.current = fromBottom(element);
      settled.current = shapeOf(element);
    }
    atBottom.current = nearBottom(element);
    // The event of our own scroll can come after the content has grown: far from the bottom, yet not moved up.
    if (atBottom.current) {
      follow(true);
    } else if (element.scrollTop < lastTop.current) {
      follow(false);
    }
    lastTop.current = element.scrollTop;
  };
  // Opening or closing a tool card moves the bottom without a scroll event: look again once it has, and
  // before the resize is observed, so that an opened card's head is not pushed out of view.
  const onClick = (event: MouseEvent): void => {
    const element = scroller.current;
    if (element !== null && event.target instanceof Element && event.target.closest("summary:not(.tl-static)") !== null) {
      row.current = null;
      requestAnimationFrame(() => follow(nearBottom(element)));
    }
  };
  const jump = (): void => {
    held.current = false;
    row.current = null;
    follow(true);
    toBottom();
  };
  const hold = (selector: string): (() => void) => {
    held.current = true;
    row.current = selector;
    settled.current = null;
    follow(false);
    return () => {
      row.current = null;
      // After a `jump` the place is already chosen.
      if (held.current) {
        held.current = false;
        // Not measured here: the next timeline is already in the scroller.
        follow(atBottom.current);
      }
    };
  };
  return {scroller, following, onScroll, onClick, jump, hold};
};
