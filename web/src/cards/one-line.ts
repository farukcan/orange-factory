import type {ClipboardEvent} from "react";

/** Line breaks become spaces, at the ends too: the text beside the caret must not join the pasted word. */
export const oneLine = (text: string): string => text.replace(/\s*[\r\n]+\s*/g, " ");

/** Folds only the pasted text: line breaks the value already has stay. */
export const pasteOneLine = (event: ClipboardEvent<HTMLTextAreaElement>): void => {
  const text = event.clipboardData.getData("text/plain");
  if (/[\r\n]/.test(text)) {
    event.preventDefault();
    // Deprecated, but the only insert that keeps the caret, undo and the input event.
    document.execCommand("insertText", false, oneLine(text));
  }
};

/**
 * A ref: the same for text dropped from elsewhere; text dragged within the field moves as it is. At `beforeinput`
 * the caret is at the drop point and a moved text has left its source. React's `onBeforeInput` misses drops.
 */
export const dropOneLine = (field: HTMLTextAreaElement): (() => void) => {
  const listeners = new AbortController();
  const {signal} = listeners;
  let isOwnDrag = false;
  field.addEventListener("dragstart", () => { isOwnDrag = true; }, {signal});
  field.addEventListener("dragend", () => { isOwnDrag = false; }, {signal});
  field.addEventListener("beforeinput", (event) => {
    if (event.inputType === "insertFromDrop" && !isOwnDrag && event.data !== null && /[\r\n]/.test(event.data)) {
      event.preventDefault();
      document.execCommand("insertText", false, oneLine(event.data));
    }
  }, {signal});
  return () => listeners.abort();
};
