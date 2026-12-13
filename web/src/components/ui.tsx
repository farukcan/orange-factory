import type {ReactNode} from "react";
import {useI18n} from "../i18n/context";

/** The small building blocks of the industrial-mono look. */

export const PageHead = ({index, label, title, actions}: {index: string; label: string; title: string; actions: ReactNode}) => (
  <header className="page-head">
    <div>
      <p className="label">{index} / {label}</p>
      <h1>{title}</h1>
    </div>
    <div className="row">{actions}</div>
  </header>
);

export const Empty = ({text}: {text: string}) => (
  <div className="empty"><span>{text}</span></div>
);

export const ErrorLine = ({error}: {error: string | null}) => (error === null ? null : <p className="error-line">{error}</p>);

export const Loading = () => <Empty text={useI18n().t.loading} />;
