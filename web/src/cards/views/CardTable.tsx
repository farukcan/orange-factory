import {useState} from "react";
import type {Card, CardSchema} from "../../../../shared/cards";
import {SearchInput} from "../../components/SearchInput";
import {useI18n} from "../../i18n/context";
import {CardLink, Updated, valueText} from "../cells";

/** Every card in a row, every schema field in a column; a header sorts, the box filters on any value. */

type Sort = {key: string; descending: boolean};
const ID = "id";
const UPDATED = "updated";

const sortValue = (card: Card, key: string): string =>
  key === ID ? card.id : key === UPDATED ? card.modifiedAt : valueText(card.data[key], "1", "0");

export const CardTable = ({cards, schema}: {cards: Card[]; schema: CardSchema}) => {
  const {t} = useI18n();
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState<Sort>({key: UPDATED, descending: true});
  const fields = Object.keys(schema.properties).filter((key) => key !== "title");
  const needle = filter.trim().toLocaleLowerCase(t.locale);
  const rows = cards
    .filter((card) => needle === "" || [card.id, card.title ?? "", ...fields.map((key) => valueText(card.data[key], t.yes, t.no))]
      .some((text) => text.toLocaleLowerCase(t.locale).includes(needle)))
    .sort((a, b) => sortValue(a, sort.key).localeCompare(sortValue(b, sort.key), t.locale, {numeric: true}) * (sort.descending ? -1 : 1));
  // Field names are schema keys (English identifiers): lang="en" keeps "id" from uppercasing to "İD" in Turkish.
  const header = (key: string, label: string, lang: string) => (
    <th key={key} lang={lang} aria-sort={sort.key === key ? (sort.descending ? "descending" : "ascending") : "none"}>
      <button type="button" className="th-sort" onClick={() => setSort({key, descending: sort.key === key && !sort.descending})}>
        {label}{sort.key === key ? (sort.descending ? " ↓" : " ↑") : ""}
      </button>
    </th>
  );
  return (
    <div className="card-view">
      <SearchInput placeholder={t.filterCards(cards.length)} value={filter} onChange={setFilter} />
      <div className="table-scroll">
        <table className="table">
          <thead><tr>{header(ID, "id", "en")}{fields.map((key) => header(key, key, "en"))}{header(UPDATED, t.updated, t.locale)}</tr></thead>
          <tbody>
            {rows.map((card) => (
              <tr key={card.path} className={card.errors.length > 0 ? "invalid-row" : ""}>
                <td><CardLink card={card} /></td>
                {fields.map((key) => {
                  const text = valueText(card.data[key], t.yes, t.no);
                  // A value with no space (date, card id) would wrap at its hyphens; free text wraps as before.
                  return <td key={key} className={/\s/.test(text) ? undefined : "nowrap"}>{text}</td>;
                })}
                <td className="nowrap"><Updated card={card} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
