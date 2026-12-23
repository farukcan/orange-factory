import type {Card, SchemaProperty} from "../../../shared/cards";
import {useI18n} from "../i18n/context";
import {valueText} from "./cells";

/**
 * One frontmatter field as a form control, picked from its schema: enum → select, boolean →
 * checkbox, `format: date` → date, relation → id select, number, list (comma separated), text.
 * `undefined` from `onChange` removes the field. Objects and lists of objects stay read-only here (Raw tab).
 */

type Props = {name: string; property: SchemaProperty; value: unknown; choices: Card[] | null; onChange: (value: unknown) => void};

const typeOf = (property: SchemaProperty): string | undefined =>
  (Array.isArray(property.type) ? property.type.find((type) => type !== "null") : property.type);

/** The comma box would turn these into plain texts. */
const holdsObjects = (property: SchemaProperty, value: unknown): boolean =>
  (property.items !== undefined && typeOf(property.items) === "object")
  || (Array.isArray(value) && value.some((item) => typeof item === "object" && item !== null));

/** Typed into a box, applied when the box is left: a list or a number is not whole while being typed. */
const OnBlur = ({value, parse}: {value: string; parse: (text: string) => unknown}) => (
  <input key={value} type="text" defaultValue={value} onBlur={(event) => event.target.value !== value && parse(event.target.value)}
    onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />
);

const Control = ({property, value, choices, onChange}: Omit<Props, "name">) => {
  const {t} = useI18n();
  const type = typeOf(property);
  const options = choices !== null && type !== "array" ? choices.map((card) => ({value: card.id as unknown, label: `${card.id} · ${card.title ?? card.slug}`}))
    : property.enum?.map((option) => ({value: option, label: String(option)})) ?? null;
  if (options !== null) {
    const known = options.findIndex((option) => option.value === value);
    const shown = known >= 0 || value === undefined || value === null ? options : [...options, {value, label: `${valueText(value, t.yes, t.no)} ?`}];
    const selected = shown.findIndex((option) => option.value === value);
    return (
      <select value={selected} onChange={(event) => onChange(Number(event.target.value) < 0 ? undefined : shown[Number(event.target.value)].value)}>
        <option value={-1}>—</option>
        {shown.map((option, position) => <option key={option.label} value={position}>{option.label}</option>)}
      </select>
    );
  }
  if (type === "boolean") {
    return <input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} />;
  }
  if (type === "array" && !holdsObjects(property, value)) {
    return <OnBlur value={valueText(value, t.yes, t.no)} parse={(text) => onChange(text.split(",").map((item) => item.trim()).filter((item) => item !== ""))} />;
  }
  if (type === "number" || type === "integer") {
    // Not a number: nothing is written (the box shows the saved value again on the next render).
    return <OnBlur value={valueText(value, t.yes, t.no)} parse={(text) => text.trim() === "" ? onChange(undefined)
      : Number.isNaN(Number(text)) ? undefined : onChange(Number(text))} />;
  }
  // An array that got here holds objects.
  if (type === "object" || type === "array" || (typeof value === "object" && value !== null)) {
    return <code className="field-readonly" title={t.editInRaw}>{valueText(value, t.yes, t.no)}</code>;
  }
  const change = (text: string): void => onChange(text === "" ? undefined : text);
  // Text wraps and grows (a long description stays readable); Enter does not add a line.
  return property.format === "date" ? <input type="date" value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)} />
    : <textarea className="field-text" rows={1} value={valueText(value, t.yes, t.no)} onChange={(event) => change(event.target.value)}
      onKeyDown={(event) => event.key === "Enter" && event.preventDefault()} />;
};

export const FieldInput = (props: Props) => (
  <label className="field" title={props.property.description}>
    <span className="label" lang="en">{props.name}</span>
    <Control {...props} />
  </label>
);
