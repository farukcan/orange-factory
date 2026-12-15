import type {CardSchema} from "../../../../shared/cards";

/** The kanban's columns: the value each writes, and where a key moves a card. Pure: tested without a DOM. */

/** The column of cards without a value: shown only while some card has none. */
export const NONE = "—";

const STEPS: Partial<Record<string, number>> = {ArrowLeft: -1, ArrowRight: 1};

/** The enum value a column stands for, in its own type (a column title is always text). */
export const valueOf = (schema: CardSchema, field: string, column: string): unknown =>
  (schema.properties[field]?.enum ?? []).find((value) => String(value) === column) ?? column;

type Keys = {altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; key: string};

/** Alt+← or Alt+→ and no other modifier: the keys that move a kanban card. */
export const isMoveKey = (event: Keys): boolean =>
  event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && STEPS[event.key] !== undefined;

/** The column `key` moves a card in `current` to, or null at the board's edge. Never "—": the keyboard never clears the field. */
export const keyTarget = (columns: string[], current: string, key: string): string | null => {
  const targets = columns.filter((column) => column !== NONE);
  return targets[targets.indexOf(current) + (STEPS[key] ?? 0)] ?? null;
};
