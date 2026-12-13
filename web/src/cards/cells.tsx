import type {Card} from "../../../shared/cards";
import {dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {cardHref} from "../router";

/** How card values read in lists: one line of text per frontmatter value, and the card's own link. */

export const valueText = (value: unknown, yes: string, no: string): string =>
  value === undefined || value === null ? "" : typeof value === "boolean" ? (value ? yes : no)
    : Array.isArray(value) ? value.map((item) => valueText(item, yes, no)).join(", ")
      : typeof value === "object" ? JSON.stringify(value) : String(value);

/** Newest change first: kanban columns and the overview's recent list. */
export const byRecent = (a: Card, b: Card): number => b.modifiedAt.localeCompare(a.modifiedAt);

export const CardLink = ({card}: {card: Card}) => {
  const {t} = useI18n();
  return (
    <a className="card-link" href={cardHref(card.id)} title={card.path}>
      <span className="mono-id">{card.id}</span>
      <span>{card.title ?? card.slug}</span>
      {card.errors.length > 0 && <span className="badge bad" title={card.errors.join("\n")}>{t.invalidCount(card.errors.length)}</span>}
    </a>
  );
};

export const Updated = ({card}: {card: Card}) => <span className="mono-id">{dateTime(card.modifiedAt, useI18n().t.locale)}</span>;
