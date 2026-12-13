import type {Card, CardIndex} from "../../../shared/cards";
import {useI18n} from "../i18n/context";
import {CardLink} from "./cells";

/** What the card points to (relation fields and [[ID]] links) and what points to it. As saved on disk. */

export const CardLinks = ({card, index}: {card: Card; index: CardIndex}) => {
  const {t} = useI18n();
  const backlinks = index.cards.filter((other) => other.path !== card.path && other.links.includes(card.id));
  return (
    <>
      <section className="panel-section">
        <p className="label">{t.linksOut(card.links.length)}</p>
        {card.links.map((id) => {
          const target = index.cards.find((other) => other.id === id);
          return target === undefined ? <p key={id} className="bad-text">{t.linkMissing(id)}</p> : <CardLink key={id} card={target} />;
        })}
      </section>
      <section className="panel-section">
        <p className="label">{t.backlinks(backlinks.length)}</p>
        {backlinks.map((other) => <CardLink key={other.path} card={other} />)}
      </section>
    </>
  );
};
