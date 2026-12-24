import {useRef} from "react";
import {isToApply} from "./field-value";

/** Ties a control to the error under it. */
export type Invalid = {"aria-invalid": true; "aria-describedby": string} | null;

/** Typed into a box, applied when the box is left: a list or a number is not whole while being typed. */
export const OnBlur = ({value, invalid, parse}: {value: string; invalid: Invalid; parse: (text: string) => unknown}) => {
  const typed = useRef(false);
  const apply = (text: string): void => {
    if (isToApply(typed.current, text, value, invalid !== null)) {
      parse(text);
    }
    typed.current = false;
  };
  return (
    <input {...invalid} key={value} type="text" defaultValue={value} onInput={() => { typed.current = true; }} onBlur={(event) => apply(event.target.value)}
      onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />
  );
};
