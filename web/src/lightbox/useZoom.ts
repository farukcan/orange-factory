import {useEffect, useState, type RefObject} from "react";
import {usePan, type PanHandlers} from "./usePan";
import {centred, fitView, settle, zoomAt, type Point, type Size, type View} from "./zoom";

/**
 * Zoom (wheel, pinch, + − 0 1 keys, the buttons) and pan (drag, arrow keys) of the image on a stage.
 * `view` is null while CSS fits the image; a gesture starts from the view that fit equals, measured
 * at that moment, so the switch from CSS to transform never jumps.
 */

const STEP = 1.25;
const PAN_PX = 80;
// A trackpad pinch arrives as wheel events with ctrlKey and small deltas: it needs the steeper rate.
const WHEEL_RATE = 0.002;
const PINCH_RATE = 0.01;
const LINE_PX = 16;
// An arrow moves the window over the image, so the image goes the other way.
const ARROWS: ReadonlyMap<string, Point> = new Map([
  ["ArrowLeft", {x: PAN_PX, y: 0}], ["ArrowRight", {x: -PAN_PX, y: 0}], ["ArrowUp", {x: 0, y: PAN_PX}], ["ArrowDown", {x: 0, y: -PAN_PX}],
]);

type Frame = {stage: Size; image: Size};

export type Zoom = {
  view: View | null;
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  actualSize: () => void;
  pointer: PanHandlers;
};

/** `onStep`: ← (-1) or → (1) was pressed while the image is fitted. */
export const useZoom = (stage: RefObject<HTMLDivElement | null>, image: RefObject<HTMLImageElement | null>, onStep: (delta: number) => void): Zoom => {
  const [view, setView] = useState<View | null>(null);
  // Null until the image has loaded: there is nothing to zoom yet.
  const measure = (): Frame | null => stage.current === null || image.current === null || image.current.naturalWidth === 0 ? null : {
    stage: {width: stage.current.clientWidth, height: stage.current.clientHeight},
    image: {width: image.current.naturalWidth, height: image.current.naturalHeight},
  };
  const change = (next: (current: View, frame: Frame) => View): void => {
    const frame = measure();
    if (frame !== null) {
      setView((current) => settle(frame.stage, frame.image, next(current ?? fitView(frame.stage, frame.image), frame)));
    }
  };
  const zoomBy = (factor: number, at: Point | null): void =>
    change((current, frame) => zoomAt(current, at ?? {x: frame.stage.width / 2, y: frame.stage.height / 2}, factor));
  const zoomIn = (): void => zoomBy(STEP, null);
  const zoomOut = (): void => zoomBy(1 / STEP, null);
  const fit = (): void => setView(null);
  const actualSize = (): void => change((_, frame) => centred(frame.stage, frame.image, 1));
  const onArrow = (key: string, by: Point): void => {
    if (view !== null) {
      change((current) => ({...current, x: current.x + by.x, y: current.y + by.y}));
    } else if (by.x !== 0) {
      onStep(key === "ArrowLeft" ? -1 : 1);
    }
  };
  const keys: ReadonlyMap<string, () => void> = new Map([["+", zoomIn], ["=", zoomIn], ["-", zoomOut], ["0", fit], ["1", actualSize]]);
  // Re-subscribed on every render, so a key acts on the view on screen. The wheel listener is native and
  // non-passive: React's is passive, so it could not keep the browser from zooming the whole page on a pinch.
  useEffect(() => {
    const box = stage.current;
    if (box === null) {
      return undefined;
    }
    const onWheel = (event: WheelEvent): void => {
      event.preventDefault();
      const rect = box.getBoundingClientRect();
      const delta = event.deltaY * (event.deltaMode === 1 ? LINE_PX : 1);
      zoomBy(Math.exp(-delta * (event.ctrlKey ? PINCH_RATE : WHEEL_RATE)), {x: event.clientX - rect.left, y: event.clientY - rect.top});
    };
    const onKey = (event: KeyboardEvent): void => {
      // ⌘+ and ⌘− stay the browser's own zoom, Alt+← its history.
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const arrow = ARROWS.get(event.key);
      if (arrow !== undefined) {
        event.preventDefault();
        onArrow(event.key, arrow);
      } else {
        keys.get(event.key)?.();
      }
    };
    const onResize = (): void => change((current) => current);
    box.addEventListener("wheel", onWheel, {passive: false});
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      box.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  });
  return {view, zoomIn, zoomOut, fit, actualSize, pointer: usePan(view, (next) => change(() => next))};
};
