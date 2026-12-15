import {useEffect, useRef, useState, type RefObject} from "react";

/**
 * Focus for an item that re-renders as a new element elsewhere (a kanban card in its new column): after
 * `refocus(selector)`, the element `selector` names under `root` gets the focus once it is rendered. The
 * selector must name only the new place: a stale render may still show the item where it was.
 * `version` is what changes when the items render again (the card list).
 */
export const useRefocus = (version: unknown): {root: RefObject<HTMLDivElement | null>; refocus: (selector: string) => void} => {
  const root = useRef<HTMLDivElement>(null);
  const [selector, setSelector] = useState<string | null>(null);
  useEffect(() => {
    const target = selector === null ? null : root.current?.querySelector<HTMLElement>(selector) ?? null;
    if (target !== null) {
      target.focus();
      setSelector(null);
    }
  }, [selector, version]);
  return {root, refocus: setSelector};
};
