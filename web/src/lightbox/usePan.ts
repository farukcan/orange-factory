import {useRef, type PointerEvent} from "react";
import type {Point, View} from "./zoom";

/** Drag to pan. A press that moves less than the slop is a click, and changes nothing. */

const DRAG_SLOP_PX = 3;

type Drag = {from: Point; view: View; moved: boolean};
type PointerHandler = (event: PointerEvent<HTMLDivElement>) => void;

export type PanHandlers = {onPointerDown: PointerHandler; onPointerMove: PointerHandler; onPointerUp: () => void; onPointerCancel: () => void};

/** `view` is what a drag begins from (null: fitted, nothing to pan); `apply` sets each new one. */
export const usePan = (view: View | null, apply: (view: View) => void): PanHandlers => {
  const drag = useRef<Drag | null>(null);
  const end = (): void => {
    drag.current = null;
  };
  const onPointerDown: PointerHandler = (event) => {
    if (event.button === 0 && view !== null) {
      drag.current = {from: {x: event.clientX, y: event.clientY}, view, moved: false};
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };
  const onPointerMove: PointerHandler = (event) => {
    const current = drag.current;
    if (current === null) {
      return;
    }
    const dx = event.clientX - current.from.x;
    const dy = event.clientY - current.from.y;
    if (current.moved || Math.hypot(dx, dy) >= DRAG_SLOP_PX) {
      drag.current = {...current, moved: true};
      apply({...current.view, x: current.view.x + dx, y: current.view.y + dy});
    }
  };
  return {onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end};
};
