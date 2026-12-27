import type {ReactNode} from "react";
import {useI18n} from "../i18n/context";

/** The small building blocks of the industrial-mono look. */

// `label` may carry its own lang: an English name ("Agent & Skill") must not uppercase the Turkish way.
export const PageHead = ({index, label, title, actions}: {index: string; label: ReactNode; title: string; actions: ReactNode}) => (
  <header className="page-head">
    <div>
      <p className="label">{index} / {label}</p>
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

export const Empty = ({text}: {text: string}) => (
  <div className="empty"><span>{text}</span></div>
);

export const ErrorLine = ({error}: {error: string | null}) => (error === null ? null : <p className="error-line" role="alert">{error}</p>);

export const Loading = () => <Empty text={useI18n().t.loading} />;

export const SectionTitle = ({letter, title}: {letter: string; title: string}) => (
  <h2 className="section-title">
    <span className="letter">{letter}</span>
    <span>{title}</span>
    <span className="rule" aria-hidden="true" />
  </h2>
);

export const Stat = ({index, label, value, note, dot}: {index: number; label: string; value: string; note: string; dot: number}) => (
  <div className="cell stat">
    <div className="stat-top">
      <span className="label">{String(index).padStart(2, "0")} / {label}</span>
      <span className={`dot dot-${dot % 4}`} aria-hidden="true" />
    </div>
    <p className="stat-value">{value}</p>
    <p className="muted">{note}</p>
  </div>
);

export const Chip = ({tone, children}: {tone: "waiting" | "live" | "neutral"; children: ReactNode}) => (
  <span className={`chip chip-${tone}`}>{children}</span>
);

export const Tabs = <T extends string>({tabs, active, onChange}: {tabs: {id: T; label: string}[]; active: T; onChange: (id: T) => void}) => (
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
