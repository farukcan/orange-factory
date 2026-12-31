import {useId, type ReactNode} from "react";
import {useI18n} from "../i18n/context";

/** The small building blocks of the industrial-mono look. */

/** The title is the page's name in the menu; `label` is a real path above it (class folder, session), or null. */
export const PageHead = ({label, title, actions}: {label: ReactNode; title: ReactNode; actions: ReactNode}) => (
  <header className="page-head">
    <div>
      {label !== null && <p className="label">{label}</p>}
      <h1>{title}</h1>
    </div>
    <div className="row">{actions}</div>
  </header>
);

/** A number badge that a screen reader hears as `label` ("3 decisions waiting"), also its tooltip. */
export const Count = ({className, value, label}: {className: string; value: number | string; label: string}) => (
  <span className={className} title={label}>
    <span aria-hidden="true">{value}</span>
    <span className="sr-only">{label}</span>
  </span>
);

/** An explanation behind a "?": a native popover, so Enter/Space open and close it and Esc closes it. */
export const Help = ({label, text}: {label: string; text: string}) => {
  const id = useId();
  return (
    <>
      <button type="button" className="btn help-button" popoverTarget={id} aria-label={label} title={label}>?</button>
      <p id={id} popover="auto" className="help-text">{text}</p>
    </>
  );
};

export const Empty = ({text}: {text: string}) => (
  <div className="empty"><span>{text}</span></div>
);

export const ErrorLine = ({error}: {error: string | null}) => (error === null ? null : <p className="error-line" role="alert">{error}</p>);

export const Loading = () => <Empty text={useI18n().t.loading} />;

export const SectionTitle = ({title}: {title: string}) => (
  <h2 className="section-title">
    <span>{title}</span>
    <span className="rule" aria-hidden="true" />
  </h2>
);

export const Stat = ({label, value, note}: {label: string; value: string; note: string}) => (
  <div className="cell stat">
    <span className="label">{label}</span>
    <p className="stat-value">{value}</p>
    <p className="muted">{note}</p>
  </div>
);

export const Chip = ({tone, children}: {tone: "waiting" | "live" | "idle" | "neutral"; children: ReactNode}) => (
  <span className={`chip chip-${tone}`}>{children}</span>
);

export const Tabs = <T extends string>({tabs, active, onChange}: {tabs: {id: T; label: ReactNode}[]; active: T; onChange: (id: T) => void}) => (
  <div className="tabs" role="tablist">
    {tabs.map((tab) => (
      <button key={tab.id} type="button" role="tab" aria-selected={tab.id === active}
        className={tab.id === active ? "active" : ""} onClick={() => onChange(tab.id)}>
        {tab.label}
      </button>
    ))}
  </div>
);

export type BarPart = {key: string; label: string; value: number; color: string};

/** A stacked bar; parts with a zero value are left out. */
export const StackedBar = ({parts}: {parts: BarPart[]}) => {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return (
    <div className="bar" aria-hidden="true">
      {total > 0 && parts.filter((part) => part.value > 0).map((part) => (
        <span key={part.key} title={part.label} style={{width: `${(part.value / total) * 100}%`, background: part.color}} />
      ))}
    </div>
  );
};

/** Hatched filler cells that close the last row of an N-column grid instead of showing bare ink. */
export const Fill = ({count, cols}: {count: number; cols: number}) => (
  <>
    {Array.from({length: (cols - (count % cols)) % cols}, (_, index) => (
      <div key={index} className="cell filler" aria-hidden="true" />
    ))}
  </>
);
