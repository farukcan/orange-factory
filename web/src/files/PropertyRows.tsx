import {X} from "lucide-react";
import {useRef, useState} from "react";
import {flushSync} from "react-dom";
import type {SchemaProperty} from "../../../shared/cards";
import {useCards} from "../cards/CardsContext";
import {FieldInput} from "../cards/FieldInput";
import {choicesFor} from "../cards/new-card";
import {useI18n} from "../i18n/context";
import {AddProperty} from "./AddProperty";
import {propertyOf, type Fields} from "./properties";

/**
 * A file's frontmatter as rows, name and value, above the visual editor. A card's fields come from its class's
 * schema, the empty ones too; any other field is edited by what its value is.
 */

type Props = {path: string; values: Fields; onChange: (name: string, value: unknown) => void; onTyping: (typing: boolean) => void; onSave: () => void};

const CONTROL = "input, select, textarea";

export const PropertyRows = ({path, values, onChange, onTyping, onSave}: Props) => {
  const {t} = useI18n();
  const {index} = useCards();
  const section = useRef<HTMLElement>(null);
  // Kept from the start: a number box that was emptied is still a number box.
  const [types, setTypes] = useState<Record<string, SchemaProperty>>(() =>
    Object.fromEntries(Object.entries(values).map(([name, value]) => [name, propertyOf(value)])));
  const card = index?.cards.find((each) => each.path === path);
  const cls = index?.classes.find((each) => each.path === card?.classPath);
  const schema = cls?.schema?.properties ?? {};
  const names = [...Object.keys(schema), ...Object.keys(values).filter((name) => !Object.hasOwn(schema, name))];
  const add = (name: string, property: SchemaProperty, value: unknown): void => {
    flushSync(() => {
      setTypes((current) => ({...current, [name]: property}));
      onChange(name, value);
    });
    section.current?.querySelector(`[data-name="${CSS.escape(name)}"]`)?.querySelector<HTMLElement>(CONTROL)?.focus();
  };
  const save = (): void => {
    // A list or a number is applied when its box is left; the box may be drawn anew then, so the focus is put back.
    const box = document.activeElement;
    const row = box?.closest(".property-row");
    if (row && box instanceof HTMLElement) {
      flushSync(() => box.blur());
      (box.isConnected ? box : row.querySelector<HTMLElement>(CONTROL))?.focus();
    }
    onSave();
  };
  return (
    <section className="property-rows" ref={section} aria-label={t.properties} onKeyDown={(event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        save();
      }
    }}>
      {names.map((name) => {
        const known = Object.hasOwn(schema, name);
        const property = known ? schema[name] : types[name] ?? propertyOf(values[name]);
        // Emptied, a field outside the schema stays as an empty value: its row must not go while it is typed in.
        const emptied = known ? undefined : property.type === "string" ? "" : null;
        return (
          <div key={name} className="property-row" data-name={name}>
            <FieldInput name={name} property={property} value={values[name]} choices={cls === undefined || index === null ? null : choicesFor(name, cls, index)}
              note={null} error={null} errorRoom={false} readOnlyHint={t.editInSource} onTyping={onTyping}
              onChange={(value) => onChange(name, value === undefined ? emptied : value)} />
            {Object.hasOwn(values, name) && (
              <button type="button" className="property-remove" aria-label={t.propertyRemove(name)} title={t.propertyRemove(name)} onClick={() => {
                onChange(name, undefined);
                section.current?.querySelector<HTMLElement>(".property-add")?.focus(); // this button goes
              }}><X size={14} aria-hidden="true" /></button>
            )}
          </div>
        );
      })}
      <AddProperty taken={names} onAdd={add} />
    </section>
  );
};
