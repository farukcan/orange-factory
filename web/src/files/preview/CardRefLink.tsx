import type {ReactNode, RefObject} from "react";
import {CardBody} from "../../cards/CardBody";
import {useCards} from "../../cards/CardsContext";
import {valueText} from "../../cards/cells";
import {useI18n} from "../../i18n/context";
import {PeekLink} from "./PeekLink";

/** A link to a card that shows the card on hover (PeekLink). */

type Props = {id: string | undefined; href: string; cardId: string; root: RefObject<HTMLDivElement | null>; children: ReactNode};

const CardPeek = ({id, cardId}: {id: string; cardId: string}) => {
  const {t} = useI18n();
  const {index} = useCards();
  const card = index?.cards.find((candidate) => candidate.id === cardId);
  const status = valueText(card?.data.status, t.yes, t.no);
  return (
    <>
      <div id={id} className="card-peek-head">
        {card === undefined ? <span>{index === null ? t.loading : t.cardNotFound(cardId)}</span> : (
          <>
            <span className="row"><span className="mono-id">{card.id}</span>{status !== "" && <span className="badge">{status}</span>}</span>
            <strong>{card.title ?? card.slug}</strong>
          </>
        )}
      </div>
      {/* Inert: a glance, whose own links open no further previews and take no Tab stop. */}
      {card !== undefined && <div inert><CardBody card={card} /></div>}
    </>
  );
};

export const CardRefLink = ({id, href, cardId, root, children}: Props) => (
  <PeekLink root={root} peek={(headId) => <CardPeek id={headId} cardId={cardId} />}
    link={(peek) => <a id={id} className="md-link" href={href} {...peek}>{children}</a>} />
);
