import {useLayoutEffect, useRef, useState, type RefObject} from "react";

/**
 * A scroller that stays at the bottom while you are there: each change of `signature` (what the
 * scroller shows, e.g. event counts) scrolls down, until you scroll up; `jump` resumes following.
 */

const NEAR_BOTTOM_PX = 80;

export type FollowBottom = {
  scroller: RefObject<HTMLDivElement | null>;
  following: boolean;
  onScroll: () => void;
  jump: () => void;
};

export const useFollowBottom = (signature: string): FollowBottom => {
  const scroller = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);
  const toBottom = (): void => {
    const element = scroller.current;
    if (element !== null) {
      element.scrollTop = element.scrollHeight;
    }
  };
  useLayoutEffect(() => {
    if (following) {
      toBottom();
    }
  }, [signature, following]);
  const onScroll = (): void => {
    const element = scroller.current;
    if (element !== null) {
      setFollowing(element.scrollHeight - element.scrollTop - element.clientHeight < NEAR_BOTTOM_PX);
    }
  };
  return {scroller, following, onScroll, jump: () => { setFollowing(true); toBottom(); }};
};
