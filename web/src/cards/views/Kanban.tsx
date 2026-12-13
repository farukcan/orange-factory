import {useState} from "react";
import type {Card, CardSchema} from "../../../../shared/cards";
import type {FileView, SaveFileResult} from "../../../../shared/files";
import {withFields} from "../../../../shared/markdown";
import {getJson, messageOf, putJson} from "../../api";
import {ErrorLine} from "../../components/ui";
import {useI18n} from "../../i18n/context";
import {byRecent, CardLink, Updated, valueText} from "../cells";
import {useCards} from "../CardsContext";

/**
 * Cards in columns by `kanban.field`: the field's enum (or the values found), plus "—" while some
 * card has none. Dropping a card on a column writes only that field into the file, through the same
 * version-checked save as the editor (YAML comments and field order kept).
 */

const NONE = "—";

const columnsOf = (cards: Card[], schema: CardSchema, field: string): string[] => {
  const declared = (schema.properties[field]?.enum ?? []).map(String);
  const found = cards.map((card) => valueText(card.data[field], "true", "false")).filter((value) => value !== "");
  return [...new Set([...declared, ...found])];
};

/** The enum value a column stands for, in its own type (a column title is always text). */
const valueOf = (schema: CardSchema, field: string, column: string): unknown =>
  (schema.properties[field]?.enum ?? []).find((value) => String(value) === column) ?? column;

export const Kanban = ({cards, schema, field}: {cards: Card[]; schema: CardSchema; field: string}) => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const columnOf = (card: Card): string => valueText(card.data[field], "true", "false") || NONE;
  // "—" only while some card has no value: dropping there would clear a field the schema likely needs.
  const columns = [...columnsOf(cards, schema, field), ...(cards.some((card) => columnOf(card) === NONE) ? [NONE] : [])];
  const move = async (path: string, column: string): Promise<void> => {
    const view = await getJson<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`);
    if (view.text === null || view.version === null) {
      throw new Error(`${path} is not an editable text file`);
    }
    const text = withFields(view.text, {[field]: column === NONE ? undefined : valueOf(schema, field, column)});
    await putJson<SaveFileResult>("/api/files/file", {path, text, baseVersion: view.version});
    await refresh();
  };
  const drop = (column: string, path: string): void => {
    setOver(null);
    setError(null);
    const card = cards.find((candidate) => candidate.path === path);
    if (card === undefined || columnOf(card) === column) {
      return; // back in its own column (or not a card of this board): nothing to write
    }
    move(path, column).catch((failure: unknown) => setError(t.moveFailed(path, messageOf(failure))));
  };
  return (
    <div className="card-view">
      <ErrorLine error={error} />
      <p className="mono-id">{t.kanbanHint(field)}</p>
      <div className="kanban">
        {columns.map((column) => {
          const inColumn = cards.filter((card) => columnOf(card) === column).sort(byRecent);
          return (
            <section key={column} className={over === column ? "kanban-col over" : "kanban-col"} aria-label={column}
              onDragOver={(event) => { event.preventDefault(); setOver(column); }} onDragLeave={() => setOver(null)}
              onDrop={(event) => { event.preventDefault(); drop(column, event.dataTransfer.getData("text/plain")); }}>
              <p className="kanban-head"><span>{column}</span><span>{inColumn.length}</span></p>
              {inColumn.map((card) => (
                <div key={card.path} className="kanban-card" draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", card.path)}>
                  <CardLink card={card} />
                  <Updated card={card} />
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
};
