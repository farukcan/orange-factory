import {useRef, useState, type RefObject} from "react";
import type {Card, CardSchema} from "../../../../shared/cards";
import type {FileView, SaveFileResult} from "../../../../shared/files";
import {withFields} from "../../../../shared/markdown";
import {getJson, messageOf, putJson} from "../../api";
import {useI18n} from "../../i18n/context";
import {useCards} from "../CardsContext";
import {NONE, valueOf} from "./kanbanColumns";
import {useRefocus} from "./useRefocus";

/**
 * Moving a kanban card to a column writes only `field` into its file, through the same version-checked save as
 * the editor (YAML comments and field order kept). One move at a time: a repeated key would write from the column
 * the card is leaving. The card renders again in its new column: the focus follows it there and the move is
 * announced (`announce`, for an aria-live line).
 */

export type KanbanMove = {board: RefObject<HTMLDivElement | null>; move: (card: Card, column: string) => void; error: string | null; announce: string};

export const useKanbanMove = (cards: Card[], schema: CardSchema, field: string): KanbanMove => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const [error, setError] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const {root: board, refocus} = useRefocus(cards);
  const moving = useRef(false);
  const write = async (path: string, column: string): Promise<void> => {
    const view = await getJson<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`);
    if (view.text === null || view.version === null) {
      throw new Error(`${path} is not an editable text file`);
    }
    const text = withFields(view.text, {[field]: column === NONE ? undefined : valueOf(schema, field, column)});
    await putJson<SaveFileResult>("/api/files/file", {path, text, baseVersion: view.version});
    await refresh();
  };
  const move = (card: Card, column: string): void => {
    if (moving.current) {
      return;
    }
    moving.current = true;
    setError(null);
    write(card.path, column).then(() => {
      refocus(`[data-column="${CSS.escape(column)}"] [data-path="${CSS.escape(card.path)}"] a`);
      setAnnounce(t.movedTo(card.title ?? card.slug, column));
    }, (failure: unknown) => setError(t.moveFailed(card.path, messageOf(failure)))).finally(() => { moving.current = false; });
  };
  return {board, move, error, announce};
};
