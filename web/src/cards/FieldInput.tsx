import {useId, type ClipboardEvent} from "react";
import type {Card, SchemaProperty} from "../../../shared/cards";
import {useI18n} from "../i18n/context";
import {valueText} from "./cells";
import {isNotNumber, isReadOnly, parseList, parseNumber, typeOf} from "./field-value";

/**
 * One frontmatter field as a form control, picked from its schema: enum → select, boolean →
 * checkbox, `format: date` → date, relation → id select, number, list (comma separated), text.
 * `note` stands beside the name, `error` under the control (text in a number field shows its own);
 * `errorRoom` keeps that line's place while there is no error, so nothing moves when one goes (a button
 * that moves while pressed loses its click). `undefined` from `onChange` removes the field. Objects and
 * lists of objects stay read-only here; `readOnlyHint` says where to edit them.
 */

type Props = {
  name: string;
  property: SchemaProperty;
  value: unknown;
  choices: Card[] | null;
  note: string | null;
  error: string | null;
  errorRoom: boolean;
  readOnlyHint: string;
  onChange: (value: unknown) => void;
};

/** Ties a control to the error under it. */
type Invalid = {"aria-invalid": true; "aria-describedby": string} | null;

/** Typed into a box, applied when the box is left: a list or a number is not whole while being typed. */
const OnBlur = ({value, invalid, parse}: {value: string; invalid: Invalid; parse: (text: string) => unknown}) => (
  <input {...invalid} key={value} type="text" defaultValue={value} onBlur={(event) => event.target.value !== value && parse(event.target.value)}
    onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />
);

/** Line breaks become spaces, at the ends too: the text beside the caret must not join the pasted word. */
export const oneLine = (text: string): string => text.replace(/\s*[\r\n]+\s*/g, " ");

/** Folds only the pasted text: line breaks the value already has stay. */
const pasteOneLine = (event: ClipboardEvent<HTMLTextAreaElement>): void => {
  const text = event.clipboardData.getData("text/plain");
  if (/[\r\n]/.test(text)) {
    event.preventDefault();
    // Deprecated, but the only insert that keeps the caret, undo and the input event.
    document.execCommand("insertText", false, oneLine(text));
  }
};

const Control = ({property, value, choices, invalid, readOnlyHint, onChange}: Pick<Props, "property" | "value" | "choices" | "readOnlyHint" | "onChange"> & {invalid: Invalid}) => {
  const {t} = useI18n();
  const type = typeOf(property);
  const options = choices !== null && type !== "array" ? choices.map((card) => ({value: card.id as unknown, label: `${card.id} · ${card.title ?? card.slug}`}))
    : property.enum?.map((option) => ({value: option, label: String(option)})) ?? null;
  if (options !== null) {
    const known = options.findIndex((option) => option.value === value);
    const shown = known >= 0 || value === undefined || value === null ? options : [...options, {value, label: `${valueText(value, t.yes, t.no)} ?`}];
    const selected = shown.findIndex((option) => option.value === value);
    return (
      <select {...invalid} value={selected} onChange={(event) => onChange(Number(event.target.value) < 0 ? undefined : shown[Number(event.target.value)].value)}>
        <option value={-1}>—</option>
        {shown.map((option, position) => <option key={option.label} value={position}>{option.label}</option>)}
      </select>
    );
  }
  if (type === "boolean") {
    return <input {...invalid} type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} />;
  }
  if (isReadOnly(property, value)) {
    return <code className="field-readonly" title={readOnlyHint}>{valueText(value, t.yes, t.no)}</code>;
  }
  if (type === "array") {
    return <OnBlur invalid={invalid} value={valueText(value, t.yes, t.no)} parse={(text) => onChange(parseList(property, text))} />;
  }
  if (type === "number" || type === "integer") {
    return <OnBlur invalid={invalid} value={valueText(value, t.yes, t.no)} parse={(text) => onChange(parseNumber(text))} />;
  }
  const change = (text: string): void => onChange(text === "" ? undefined : text);
  // Text wraps and grows (a long description stays readable); neither Enter nor a paste adds a line.
  return property.format === "date" ? <input {...invalid} type="date" value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)} />
    : <textarea {...invalid} className="field-text" rows={1} value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)}
      onKeyDown={(event) => event.key === "Enter" && event.preventDefault()} onPaste={pasteOneLine} />;
};

export const FieldInput = ({name, property, value, choices, note, error, errorRoom, readOnlyHint, onChange}: Props) => {
  const {t} = useI18n();
  const errorId = useId();
  const shownError = error ?? (isNotNumber(property, value) ? t.fieldNotNumber : null);
  return (
    <div className="field">
      <label className="field" title={property.description}>
        <span><span className="label" lang="en">{name}</span>{note !== null && <span className="mono-id"> · {note}</span>}</span>
        <Control property={property} value={value} choices={choices} readOnlyHint={readOnlyHint} onChange={onChange}
          invalid={shownError === null ? null : {"aria-invalid": true, "aria-describedby": errorId}} />
      </label>
      {(shownError !== null || errorRoom) && <p id={errorId} className="bad-text">{shownError ?? "\u00a0"}</p>}
    </div>
  );
};
