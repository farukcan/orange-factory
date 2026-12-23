import {useId} from "react";
import type {Card, SchemaProperty} from "../../../shared/cards";
import {useI18n} from "../i18n/context";
import {valueText} from "./cells";

/**
 * One frontmatter field as a form control, picked from its schema: enum → select, boolean →
 * checkbox, `format: date` → date, relation → id select, number, list (comma separated), text.
 * `note` stands beside the name, `error` under the control; `errorRoom` keeps that line's place while
 * there is no error, so nothing moves when one goes (a button that moves while pressed loses its
 * click). `undefined` from `onChange` removes the field. Objects and lists of objects stay read-only
 * here (Raw tab).
 */

type Props = {
  name: string;
  property: SchemaProperty;
  value: unknown;
  choices: Card[] | null;
  note: string | null;
  error: string | null;
  errorRoom: boolean;
  onChange: (value: unknown) => void;
};

/** Ties a control to the error under it. */
type Invalid = {"aria-invalid": true; "aria-describedby": string} | null;

const typeOf = (property: SchemaProperty): string | undefined =>
  (Array.isArray(property.type) ? property.type.find((type) => type !== "null") : property.type);

/** The comma box would turn these into plain texts. */
const holdsObjects = (property: SchemaProperty, value: unknown): boolean =>
  (property.items !== undefined && typeOf(property.items) === "object")
  || (Array.isArray(value) && value.some((item) => typeof item === "object" && item !== null));

/** No control for it here: an object, a list with objects, or a value that turned out to be one. */
export const isReadOnly = (property: SchemaProperty, value: unknown): boolean => {
  const type = typeOf(property);
  return property.enum === undefined && type !== "boolean" && type !== "number" && type !== "integer"
    && (type === "object" || (type === "array" ? holdsObjects(property, value) : typeof value === "object" && value !== null));
};

/** Typed into a box, applied when the box is left: a list or a number is not whole while being typed. */
const OnBlur = ({value, invalid, parse}: {value: string; invalid: Invalid; parse: (text: string) => unknown}) => (
  <input {...invalid} key={value} type="text" defaultValue={value} onBlur={(event) => event.target.value !== value && parse(event.target.value)}
    onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />
);

const Control = ({property, value, choices, invalid, onChange}: Pick<Props, "property" | "value" | "choices" | "onChange"> & {invalid: Invalid}) => {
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
    return <code className="field-readonly" title={t.editInRaw}>{valueText(value, t.yes, t.no)}</code>;
  }
  if (type === "array") {
    return <OnBlur invalid={invalid} value={valueText(value, t.yes, t.no)} parse={(text) => onChange(text.split(",").map((item) => item.trim()).filter((item) => item !== ""))} />;
  }
  if (type === "number" || type === "integer") {
    // Not a number: nothing is written (the box shows the saved value again on the next render).
    return <OnBlur invalid={invalid} value={valueText(value, t.yes, t.no)} parse={(text) => text.trim() === "" ? onChange(undefined)
      : Number.isNaN(Number(text)) ? undefined : onChange(Number(text))} />;
  }
  const change = (text: string): void => onChange(text === "" ? undefined : text);
  // Text wraps and grows (a long description stays readable); Enter does not add a line.
  return property.format === "date" ? <input {...invalid} type="date" value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)} />
    : <textarea {...invalid} className="field-text" rows={1} value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)}
      onKeyDown={(event) => event.key === "Enter" && event.preventDefault()} />;
};

export const FieldInput = ({name, property, value, choices, note, error, errorRoom, onChange}: Props) => {
  const errorId = useId();
  return (
    <div className="field">
      <label className="field" title={property.description}>
        <span><span className="label" lang="en">{name}</span>{note !== null && <span className="mono-id"> · {note}</span>}</span>
        <Control property={property} value={value} choices={choices} onChange={onChange}
          invalid={error === null ? null : {"aria-invalid": true, "aria-describedby": errorId}} />
      </label>
      {(error !== null || errorRoom) && <p id={errorId} className="bad-text">{error ?? "\u00a0"}</p>}
    </div>
  );
};
