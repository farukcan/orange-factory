import {useEffect, useRef, type RefObject} from "react";
import {onFormSaveKey} from "./save-key";

/** ⌘S / Ctrl+S for a form, wherever the focus is: leaving a box or pressing a button can take it out of the form. */
export const useSaveKey = (form: RefObject<HTMLElement | null>, save: () => void): void => {
  const latest = useRef(save); // a box left by the key draws the form anew, and that `save` is the one to run
  useEffect(() => {
    latest.current = save;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      // null: the form is not drawn. Prevented: the body's editor has saved already.
      if (form.current !== null && !event.defaultPrevented) {
        onFormSaveKey(event, form.current, () => latest.current());
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [form]);
};
