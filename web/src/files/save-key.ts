import {flushSync} from "react-dom";

/** The controls of a `FieldInput`. */
export const CONTROL = "input, select, textarea";

/** A key press, React's or the browser's. */
type SaveKeyEvent = Pick<KeyboardEvent, "metaKey" | "ctrlKey" | "key" | "preventDefault">;

/**
 * ⌘S / Ctrl+S in a form's fields. A list or a number is applied when its box is left; the box may be drawn anew
 * then, so the focus is put back. `save` must read the newest state: what was typed is applied just before it.
 */
export const onSaveKey = (event: SaveKeyEvent, save: () => void): void => {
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

/** The same key pressed anywhere on the page. A dialog open over the form keeps it from saving. */
export const onFormSaveKey = (event: SaveKeyEvent, form: Element, save: () => void): void => {
  const own = form.closest("dialog");
  const top = [...document.querySelectorAll("dialog[open]")].at(-1) ?? null;
  if (top === own) {
    onSaveKey(event, save);
  } else if (own !== null) {
    onSaveKey(event, () => undefined); // the form's own question is open: nothing to save, but no browser window either
  }
};
