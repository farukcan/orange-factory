import {useId, useRef, useState} from "react";
import {flushSync} from "react-dom";
import type {SchemaProperty} from "../../../shared/cards";
import {useI18n} from "../i18n/context";

/** The name and the type of a new property; its value is then typed in its own row. */

type Props = {taken: string[]; onAdd: (name: string, property: SchemaProperty, value: unknown) => void};

export const AddProperty = ({taken, onAdd}: Props) => {
  const {t} = useI18n();
  const errorId = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState(0);
  const types: {label: string; property: SchemaProperty; value: unknown}[] = [
    {label: t.propertyText, property: {type: "string"}, value: ""},
    {label: t.propertyNumber, property: {type: "number"}, value: null},
    {label: t.propertyYesNo, property: {type: "boolean"}, value: false},
    {label: t.propertyList, property: {type: "array"}, value: []},
  ];
  const trimmed = name.trim();
  const exists = taken.includes(trimmed);
  const close = (): void => {
    setOpen(false);
    setName("");
    setType(0);
  };
  const cancel = (): void => {
    flushSync(close);
    opener.current?.focus();
  };
  if (!open) {
    return <button ref={opener} type="button" className="btn property-add" onClick={() => setOpen(true)}>+ {t.propertyAdd}</button>;
  }
  return (
    <form className="property-new" onKeyDown={(event) => event.key === "Escape" && cancel()} onSubmit={(event) => {
      event.preventDefault();
      if (trimmed !== "" && !exists) {
        close();
        onAdd(trimmed, types[type].property, types[type].value);
      }
    }}>
      <input type="text" autoFocus aria-label={t.propertyName} placeholder={t.propertyName} value={name} aria-invalid={exists} aria-describedby={exists ? errorId : undefined}
        onChange={(event) => setName(event.target.value)} />
      <select aria-label={t.propertyType} value={type} onChange={(event) => setType(Number(event.target.value))}>
        {types.map(({label}, position) => <option key={position} value={position}>{label}</option>)}
      </select>
      <button type="submit" className="btn btn-ink" disabled={trimmed === "" || exists}>{t.propertyAdd}</button>
      <button type="button" className="btn" onClick={cancel}>{t.cancel}</button>
      {exists && <p id={errorId} className="bad-text" role="alert">{t.propertyExists(trimmed)}</p>}
    </form>
  );
};
