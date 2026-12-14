import {useState} from "react";
import type {Card} from "../../../shared/cards";
import type {FileView} from "../../../shared/files";
import {splitMarkdown} from "../../../shared/markdown";
import {usePolled} from "../api";
import {ErrorLine} from "../components/ui";
import {LazyPreview} from "../files/preview/LazyPreview";
import {useI18n} from "../i18n/context";

/** A decision card's body (why it matters, what waits on it, its media) folded into the form; read again each time it is opened. */
export const DecisionContext = ({card}: {card: Card}) => {
  const {t} = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <details className="decision-context" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="label">{t.decisionContext}</summary>
      {open && <ContextBody path={card.path} />}
    </details>
  );
};

const ContextBody = ({path}: {path: string}) => {
  const {t} = useI18n();
  const {data, error} = usePolled<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`, 0);
  if (error !== null) {
    return <ErrorLine error={error} />;
  }
  if (data === null) {
    return null;
  }
  if (data.text === null) {
    return <ErrorLine error={data.tooLarge ? t.tooLarge : t.binaryFile} />;
  }
  return <LazyPreview path={path} text={splitMarkdown(data.text).body} onOpen={null} />;
};
