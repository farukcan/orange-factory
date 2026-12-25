import {useEffect, useRef, type RefObject} from "react";

/**
 * For the pane beside a list: with the list above it (narrow) a pick would open below the screen, so the page goes to it.
 * Runs again when `picked` or `reveal` (a place in it) changes; `picked` null: nothing is open.
 */
export const useShowPicked = (picked: string | null, reveal: object | null): RefObject<HTMLDivElement | null> => {
  const pane = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opened = pane.current;
    if (opened !== null && picked !== null && opened.offsetTop > (opened.previousElementSibling as HTMLElement).offsetTop) {
      opened.scrollIntoView();
    }
  }, [picked, reveal]);
  return pane;
};
