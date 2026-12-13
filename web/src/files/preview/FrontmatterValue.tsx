import {Fragment} from "react";
import {useI18n} from "../../i18n/context";
import {keyLabel} from "./frontmatter";

/**
 * One frontmatter value, drawn by what it is: hex colours with a swatch, dates readable, web links,
 * lists as chips, nested maps as a nested grid. Recursive up to MAX_DEPTH.
 */

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const WEB = /^https?:\/\//;
const MAX_DEPTH = 4;

const Text = ({text}: {text: string}) => {
  const {t} = useI18n();
  if (HEX.test(text)) {
    return <span className="fm-color"><span className="fm-swatch" style={{background: text}} aria-hidden="true" />{text}</span>;
  }
  const day = DAY.test(text) ? new Date(`${text}T00:00:00Z`) : null;
  // "2026-13-01" matches DAY but is no date: formatting it would throw, so it stays text.
  if (day !== null && !Number.isNaN(day.getTime())) {
    const formatted = day.toLocaleDateString(t.locale, {day: "2-digit", month: "short", year: "numeric", timeZone: "UTC"});
    return <time dateTime={text} title={text}>{formatted}</time>;
  }
  if (WEB.test(text)) {
    return <a href={text} target="_blank" rel="noreferrer">{text}</a>;
  }
  return <span className="fm-text">{text}</span>;
};

const isPlain = (value: unknown): boolean => value === null || typeof value !== "object";

export const FmGrid = ({entries, depth}: {entries: [string, unknown][]; depth: number}) => (
  <dl className={`fm-grid fm-depth-${Math.min(depth, 2)}`}>
    {entries.map(([key, value]) => (
      <Fragment key={key}>
        <dt lang="en" title={key}>{keyLabel(key)}</dt>
        <dd><FmValue value={value} depth={depth} /></dd>
      </Fragment>
    ))}
  </dl>
);

export const FmValue = ({value, depth}: {value: unknown; depth: number}) => {
  const {t} = useI18n();
  if (value === null || value === undefined || value === "") {
    return <span className="fm-empty">—</span>;
  }
  if (typeof value === "boolean") {
    return <span className={value ? "fm-bool on" : "fm-bool"}>{value ? t.yes : t.no}</span>;
  }
  if (typeof value === "number") {
    return <span className="fm-number">{value}</span>;
  }
  if (typeof value === "string") {
    return <Text text={value} />;
  }
  if (Array.isArray(value)) {
    return value.every(isPlain) ? (
      <span className="fm-chips">
        {value.map((item, index) => <span key={index} className="fm-chip">{item === null ? "—" : <Text text={String(item)} />}</span>)}
      </span>
    ) : (
      <div className="fm-list">{value.map((item, index) => <FmValue key={index} value={item} depth={depth + 1} />)}</div>
    );
  }
  if (typeof value === "object") {
    return depth >= MAX_DEPTH ? <code>{JSON.stringify(value)}</code> : <FmGrid entries={Object.entries(value)} depth={depth + 1} />;
  }
  return <code>{String(value)}</code>;
};
