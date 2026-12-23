import {useCallback, useRef, useState, type Dispatch, type SetStateAction} from "react";

/**
 * Edits the visual editor holds outside `text`: writing their markdown takes up to 0.7 s (SPEC-005), so it
 * is done only when the text is needed, on save and on leaving the editor.
 */

/** `text` with the edits in it. */
export type WriteEdits = (text: string) => string;

export type HeldEdits = {
  hold: (write: WriteEdits | null) => void; // null: nothing differs from `text`
  settle: () => string; // moves the held edits into `text` and returns it
};

export const useHeldEdits = (text: string, setText: Dispatch<SetStateAction<string>>): HeldEdits & {holding: boolean} => {
  const held = useRef<WriteEdits | null>(null);
  const [holding, setHolding] = useState(false);
  const hold = useCallback((write: WriteEdits | null): void => {
    held.current = write;
    setHolding(write !== null);
  }, []);
  const settle = (): string => {
    if (held.current === null) {
      return text;
    }
    const settled = held.current(text); // before letting go: if it throws, the edits are still held
    hold(null);
    setText(settled);
    return settled;
  };
  return {holding, hold, settle};
};
