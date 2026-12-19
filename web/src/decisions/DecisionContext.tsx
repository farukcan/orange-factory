import {useState} from "react";
import type {Card} from "../../../shared/cards";
import {CardBody} from "../cards/CardBody";
import {useI18n} from "../i18n/context";

/** A decision card's body (why it matters, what waits on it, its media) folded into the form; read again each time it is opened. */
export const DecisionContext = ({card}: {card: Card}) => {
  const {t} = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <details className="decision-context" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="label">{t.decisionContext}</summary>
      {open && <CardBody card={card} />}
    </details>
  );
};
