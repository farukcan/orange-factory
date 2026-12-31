import {keyLabel} from "../files/preview/keyLabel";
import {useI18n} from "../i18n/context";
import {valueText} from "./cells";
import {isRecord} from "./field-value";

/** A read-only list with objects as a numbered list: each one's title, then every other key, one line per value. */

const Entry = ({entry}: {entry: Record<string, unknown>}) => {
  const {t} = useI18n();
  const title = typeof entry.title === "string" ? entry.title : null;
  const labels: Record<string, string> = {pros: t.pros, cons: t.cons};
  return (
    <div className="object-entry">
      {title !== null && <strong>{title}</strong>}
      {Object.entries(entry).filter(([key]) => key !== "title" || title === null).flatMap(([key, value]) => {
        const items = [value].flat() as unknown[];
        const known = Object.hasOwn(labels, key);
        // An empty list still shows its key. A key is data: not upper-cased the UI language's way (tr: "medİa").
        return (items.length > 0 ? items : [""]).map((item, position) => (
          <div key={`${key}:${position}`}>
            <span className="label" lang={known ? undefined : "en"} title={known ? undefined : key}>{known ? labels[key] : keyLabel(key)}</span> {isRecord(item) ? <Entry entry={item} /> : valueText(item, t.yes, t.no)}
          </div>
        ));
      })}
    </div>
  );
};

export const ObjectList = ({items, labelledBy, hint}: {items: unknown[]; labelledBy: string; hint: string}) => {
  const {t} = useI18n();
  return (
    <ol className="field-readonly object-list" aria-labelledby={labelledBy} title={hint}>
      {items.map((item, position) => <li key={position}>{isRecord(item) ? <Entry entry={item} /> : valueText(item, t.yes, t.no)}</li>)}
    </ol>
  );
};
