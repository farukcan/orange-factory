import type {KeyboardEvent} from "react";
import {flushSync} from "react-dom";

/** The controls of a `FieldInput`. */
export const CONTROL = "input, select, textarea";

/**
 * ⌘S / Ctrl+S in a form's fields. A list or a number is applied when its box is left; the box may be drawn anew
 * then, so the focus is put back. `save` must read the newest state: what was typed is applied just before it.
 */
export const onSaveKey = (event: KeyboardEvent, save: () => void): void => {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "s") {
    return;
  }
  event.preventDefault();
  const box = document.activeElement;
  const field = box?.closest("div.field");
  if (field && box instanceof HTMLElement) {
    flushSync(() => box.blur());
    (box.isConnected ? box : field.querySelector<HTMLElement>(CONTROL))?.focus();
  }
  save();
};
