import {useState, type KeyboardEvent, type MouseEvent} from "react";
import type {Card, CardClass, CardSchema} from "../../../../shared/cards";
import {ErrorLine} from "../../components/ui";
import {useI18n} from "../../i18n/context";
import {sessionHref} from "../../router";
import {MoveStartDialog} from "../../work/MoveStartDialog";
import {CardLeftOpen, CardTurn} from "../../work/TurnBadge";
import {byRecent, CardLink, Updated, valueText} from "../cells";
import {isMoveKey, keyTarget, NONE} from "./kanbanColumns";
import {useKanbanMove} from "./useKanbanMove";

/**
 * Cards in columns by `kanban.field`: the field's enum (or the values found), plus "—" while some
 * card has none. Dropping a card on a column, or Alt+←/→ on it, moves it there (useKanbanMove: only that
 * field is written; a stage marked `auto` asks first whether its agent starts).
 * A column shows its newest SHOWN cards until "show all": a moved card is the newest, so it stays in view.
 */

const SHOWN = 20;

const columnsOf = (cards: Card[], schema: CardSchema, field: string): string[] => {
  const declared = (schema.properties[field]?.enum ?? []).map(String);
  const found = cards.map((card) => valueText(card.data[field], "true", "false")).filter((value) => value !== "");
  return [...new Set([...declared, ...found])];
};

export const Kanban = ({cls, cards, schema, field}: {cls: CardClass; cards: Card[]; schema: CardSchema; field: string}) => {
  const {t} = useI18n();
  const [over, setOver] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const {board, move, error, announce, asked, moveOnly, started, cancel, unmoved} = useKanbanMove(cls, cards, schema, field);
  const columnOf = (card: Card): string => valueText(card.data[field], "true", "false") || NONE;
  // "—" only while some card has no value: dropping there would clear a field the schema likely needs.
  const columns = [...columnsOf(cards, schema, field), ...(cards.some((card) => columnOf(card) === NONE) ? [NONE] : [])];
  const drop = (column: string, path: string): void => {
    setOver(null);
    const card = cards.find((candidate) => candidate.path === path);
    // Back in its own column (or not a card of this board): nothing to write.
    if (card !== undefined && columnOf(card) !== column) {
      move(card, column);
    }
  };
  const onKey = (card: Card, event: KeyboardEvent<HTMLDivElement>): void => {
    if (!isMoveKey(event)) {
      return;
    }
    event.preventDefault(); // Alt+← is "back" in some browsers, at the board's edge too
    const target = keyTarget(columns, columnOf(card), event.key);
    if (target !== null) {
      move(card, target);
    }
  };
  const showAll = (column: string, event: MouseEvent<HTMLButtonElement>): void => {
    // The button goes away: the focus stays at its place, on the card above the newly shown ones.
    event.currentTarget.previousElementSibling?.querySelector("a")?.focus();
    setExpanded([...expanded, column]);
  };
  return (
    <div className="card-view">
      <ErrorLine error={error} />
      {unmoved !== null && (
        <p className="error-line">{t.cardNotMoved(unmoved.cardError ?? "")} <a href={sessionHref(unmoved.sessionId)}>{t.openSession}</a></p>
      )}
      <p className="mono-id">{t.kanbanHint(field)}</p>
      <p className="sr-only" aria-live="polite">{announce}</p>
      <div className="kanban" ref={board}>
        {columns.map((column) => {
          const inColumn = cards.filter((card) => columnOf(card) === column).sort(byRecent);
          const shown = expanded.includes(column) ? inColumn : inColumn.slice(0, SHOWN);
          return (
            <section key={column} className={over === column ? "kanban-col over" : "kanban-col"} aria-label={column} data-column={column}
              onDragOver={(event) => { event.preventDefault(); setOver(column); }} onDragLeave={() => setOver(null)}
              onDrop={(event) => { event.preventDefault(); drop(column, event.dataTransfer.getData("text/plain")); }}>
              <p className="kanban-head"><span>{column}</span><span>{inColumn.length}</span></p>
              {shown.map((card) => (
                <div key={card.path} className="kanban-card" data-path={card.path} draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", card.path)}
                  onKeyDown={(event) => onKey(card, event)}>
                  <CardLink card={card} />
                  <Updated card={card} />
                  <CardTurn cardId={card.id} />
                  <CardLeftOpen cls={cls} card={card} />
                </div>
              ))}
              {shown.length < inColumn.length && (
                <button type="button" className="btn kanban-more" onClick={(event) => showAll(column, event)}>{t.showAllCards(inColumn.length)}</button>
              )}
            </section>
          );
        })}
      </div>
      {asked !== null && (
        <MoveStartDialog card={asked.card} cls={cls} from={columnOf(asked.card)} to={asked.column}
          onStarted={(result) => started(asked, result)} onMoveOnly={() => moveOnly(asked)} onClose={cancel} />
      )}
    </div>
  );
};
