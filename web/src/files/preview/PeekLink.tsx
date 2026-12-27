import {useEffect, useId, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode, type RefObject} from "react";
import {createPortal} from "react-dom";
import {peekPlace, type PeekPlace} from "./peek-place";

/**
 * A link that shows what it points at after a short hover, or on keyboard focus (MD-044). Esc, leaving, scrolling
 * and following the link close it; touch never opens it. The pointer may move onto the preview to scroll it.
 */

const OPEN_MS = 400;
const CLOSE_MS = 200; // time to cross the gap between the link and the preview

/** What the link element takes; `onClick` closes the preview, so a link with its own action calls both. */
export type PeekHandlers = {
  "aria-describedby": string | undefined;
  onPointerEnter: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onBlur: () => void;
  onClick: () => void;
};

type Props = {
  root: RefObject<HTMLDivElement | null>;
  link: (handlers: PeekHandlers) => ReactNode;
  // The preview's content, read only while open; `headId` goes on the part that describes the link.
  peek: (headId: string) => ReactNode;
};

type BoxProps = {children: ReactNode; place: PeekPlace; onEnter: () => void; onLeave: () => void; onClose: () => void};

const PeekBox = ({children, place, onEnter, onLeave, onClose}: BoxProps) => {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    // The top layer: over a dialog too, and cut by no scrolling parent.
    box.current?.togglePopover(true);
    const listeners = new AbortController();
    const options = {capture: true, signal: listeners.signal};
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        // Only the preview: not the dialog or menu around the link.
        event.preventDefault();
        event.stopPropagation();
        close.current();
      }
    }, options);
    window.addEventListener("scroll", ({target}) => {
      if (target !== box.current) {
        close.current();
      }
    }, options);
    return () => listeners.abort();
  }, []);
  return (
    // tabIndex: browsers make a scrolling box without focusable content a Tab stop.
    <div ref={box} popover="manual" tabIndex={-1} className="card-peek" style={place} onPointerEnter={onEnter} onPointerLeave={onLeave}>
      {children}
    </div>
  );
};

export const PeekLink = ({root, link, peek}: Props) => {
  const peekId = useId();
  const timer = useRef<number | undefined>(undefined);
  const [place, setPlace] = useState<PeekPlace | null>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const keep = (): void => window.clearTimeout(timer.current);
  const after = (ms: number, action: () => void): void => {
    keep();
    timer.current = window.setTimeout(action, ms);
  };
  const open = (element: HTMLElement): void => {
    // The first line's box: a link that wraps has one per line.
    const line = element.getClientRects()[0];
    if (line !== undefined) {
      setPlace(peekPlace(line, {width: window.innerWidth, height: window.innerHeight}));
    }
  };
  const close = (): void => {
    keep();
    setPlace(null);
  };
  const leave = (): void => after(CLOSE_MS, close);
  return (
    <>
      {link({
        "aria-describedby": place === null ? undefined : peekId,
        onPointerEnter: ({pointerType, currentTarget}) => { if (pointerType !== "touch") { after(OPEN_MS, () => open(currentTarget)); } },
        onPointerLeave: leave,
        onFocus: ({currentTarget}) => { if (currentTarget.matches(":focus-visible")) { after(OPEN_MS, () => open(currentTarget)); } },
        onBlur: close,
        onClick: close,
      })}
      {place !== null && root.current !== null && createPortal(
        <PeekBox place={place} onEnter={keep} onLeave={leave} onClose={close}>{peek(peekId)}</PeekBox>, root.current)}
    </>
  );
};
