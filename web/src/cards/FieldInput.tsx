import {useId} from "react";
import type {Card, SchemaProperty} from "../../../shared/cards";
import {keyLabel} from "../files/preview/keyLabel";
import {instant} from "../format";
import {useI18n} from "../i18n/context";
import {valueText} from "./cells";
import {isReadOnly, isRecord, numberError, parseList, parseNumber, typeOf} from "./field-value";
import {ObjectList} from "./ObjectList";
import {OnBlur, type Invalid} from "./OnBlur";
import {dropOneLine, pasteOneLine} from "./one-line";

/**
 * One frontmatter field as a form control, picked from its schema: enum → select, boolean →
 * checkbox, `format: date` → date, relation → id select, number, list (comma separated), text.
 * `note` stands beside the name, `error` under the control (a number field or list shows its own);
 * `errorRoom` keeps that line's place while there is no error, so nothing moves when one goes (a button
 * that moves while pressed loses its click). `undefined` from `onChange` removes the field. Objects and
 * lists of objects stay read-only here (a list with objects as a numbered list, across the form); `readOnlyHint` says where to edit them. `onTyping` (stable) says whether
 * a number or list box holds text it has not given to `onChange` yet.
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
  onTyping: (typing: boolean) => void;
};

const Control = ({property, value, choices, invalid, readOnlyHint, onChange, onTyping}: Pick<Props, "property" | "value" | "choices" | "readOnlyHint" | "onChange" | "onTyping"> & {invalid: Invalid}) => {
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
    return <OnBlur invalid={invalid} value={valueText(value, t.yes, t.no)} parse={(text) => onChange(parseList(property, text))} onTyping={onTyping} />;
  }
  if (type === "number" || type === "integer") {
    return <OnBlur invalid={invalid} value={valueText(value, t.yes, t.no)} parse={(text) => onChange(parseNumber(text))} onTyping={onTyping} />;
  }
  const change = (text: string): void => onChange(text === "" ? undefined : text);
  // Text wraps and grows (a long description stays readable); neither Enter, a paste nor a drop adds a line.
  return property.format === "date" ? <input {...invalid} type="date" value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)} />
    : <textarea {...invalid} className="field-text" rows={1} value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)}
      onKeyDown={(event) => event.key === "Enter" && event.preventDefault()} onPaste={pasteOneLine} ref={dropOneLine} />;
};

export const FieldInput = ({name, property, value, choices, note, error, errorRoom, readOnlyHint, onChange, onTyping}: Props) => {
  const {t} = useI18n();
  const errorId = useId();
  const badNumber = numberError(property, value);
  const shownError = error ?? (badNumber === null ? null : t[badNumber]);
  const objects = isReadOnly(property, value) && Array.isArray(value) && value.some(isRecord) ? value : null;
  const label = keyLabel(name);
  // The box keeps the stored text: the readable time stands beside the name.
  const when = typeof value === "string" ? instant(value, t.locale) : null;
  // A <label> may not hold a list, and there is no control to name.
  const Row = objects === null ? "label" : "div";
  return (
    <div className={objects === null ? "field" : "field field-wide"}>
      <Row className="field" title={property.description}>
        <span id={`${errorId}-name`}><span className="label" lang="en" title={label === name ? undefined : [name, property.description].filter(Boolean).join(" · ")}>{label}</span>{when !== null && <span className="mono-id"> · {when}</span>}{note !== null && <span className="mono-id"> · {note}</span>}</span>
        {objects !== null ? <ObjectList items={objects} labelledBy={`${errorId}-name`} hint={readOnlyHint} />
          : <Control property={property} value={value} choices={choices} readOnlyHint={readOnlyHint} onChange={onChange} onTyping={onTyping}
            invalid={shownError === null ? null : {"aria-invalid": true, "aria-describedby": errorId}} />}
      </Row>
      {(shownError !== null || errorRoom) && <p id={errorId} className="bad-text">{shownError ?? "\u00a0"}</p>}
    </div>
  );
};
