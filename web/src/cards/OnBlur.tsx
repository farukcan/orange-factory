import {useEffect, useRef} from "react";
import {isToApply} from "./field-value";

/** Ties a control to the error under it. */
export type Invalid = {"aria-invalid": true; "aria-describedby": string} | null;

type Props = {
  value: string;
  invalid: Invalid;
  parse: (text: string) => unknown;
  onTyping: (typing: boolean) => void; // whether the box holds text still to be applied; must be stable
};

/** Typed into a box, applied when the box is left: a list or a number is not whole while being typed. */
export const OnBlur = ({value, invalid, parse, onTyping}: Props) => {
  const typed = useRef(false);
  useEffect(() => () => onTyping(false), [value, onTyping]); // the box goes, or is drawn anew, and its text with it
  const apply = (text: string): void => {
    if (isToApply(typed.current, text, value, invalid !== null)) {
      parse(text);
    }
    typed.current = false;
    onTyping(false);
  };
  return (
    <input {...invalid} key={value} type="text" defaultValue={value} onBlur={(event) => apply(event.target.value)}
      onInput={(event) => {
        typed.current = true;
        onTyping(isToApply(true, event.currentTarget.value, value, invalid !== null));
      }}
      onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />
  );
};
