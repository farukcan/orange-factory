import {useRef, useState, type RefObject} from "react";
import type {Card, CardClass, CardSchema} from "../../../../shared/cards";
import type {FileView, SaveFileResult} from "../../../../shared/files";
import type {StartedWork} from "../../../../shared/work";
import {withFields} from "../../../../shared/markdown";
import {getJson, messageOf, putJson} from "../../api";
import {useI18n} from "../../i18n/context";
import {asksToStart} from "../../work/card-work";
import {useCards} from "../CardsContext";
import {NONE, valueOf} from "./kanbanColumns";
import {useRefocus} from "./useRefocus";

/**
 * Moving a kanban card to a column writes only `field` into its file, through the editor's version-checked save
 * without its image extraction (YAML comments and field order kept). One move at a time: a repeated key would write from the column
 * the card is leaving. The card renders again in its new column: the focus follows it there and the move is
 * announced (`announce`, for an aria-live line). A move to a stage marked `auto` waits in `asked` for the human's
 * answer (MoveStartDialog): `moveOnly`, `started` once the server started its agent and moved it, or `cancel`.
 */

type Asked = {card: Card; column: string};

export type KanbanMove = {
  board: RefObject<HTMLDivElement | null>;
  move: (card: Card, column: string) => void;
  error: string | null;
  announce: string;
  asked: Asked | null;
  moveOnly: (asked: Asked) => void;
  started: (asked: Asked, result: StartedWork) => void;
  cancel: () => void;
  // The session that runs although its card could not be moved.
  unmoved: StartedWork | null;
};

export const useKanbanMove = (cls: CardClass, cards: Card[], schema: CardSchema, field: string): KanbanMove => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const [error, setError] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const {root: board, refocus} = useRefocus(cards);
  const moving = useRef(false);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [unmoved, setUnmoved] = useState<StartedWork | null>(null);
  const cancel = (): void => setAsked(null);
  const write = async (path: string, column: string): Promise<void> => {
    const view = await getJson<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`);
    if (view.text === null || view.version === null) {
      throw new Error(`${path} is not an editable text file`);
    }
    const text = withFields(view.text, {[field]: column === NONE ? undefined : valueOf(schema, field, column)});
    await putJson<SaveFileResult>("/api/files/field", {path, text, baseVersion: view.version});
    await refresh();
  };
  const arrived = ({card, column}: Asked): void => {
    refocus(`[data-column="${CSS.escape(column)}"] [data-path="${CSS.escape(card.path)}"] a`);
    setAnnounce(t.movedTo(card.title ?? card.slug, column));
  };
  const moveOnly = ({card, column}: Asked): void => {
    setAsked(null);
    moving.current = true;
    write(card.path, column).then(() => arrived({card, column}), (failure: unknown) => setError(t.moveFailed(card.path, messageOf(failure)))).finally(() => { moving.current = false; });
  };
  const move = (card: Card, column: string): void => {
    if (moving.current) {
      return;
    }
    setError(null);
    setUnmoved(null);
    if (!asksToStart(cls, field, column)) {
      return moveOnly({card, column});
    }
    // A closed dialog gives the focus back to what had it: after a drag that must be the card too.
    board.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(card.path)}"] a`)?.focus();
    setAsked({card, column});
  };
  const started = (moved: Asked, result: StartedWork): void => {
    if (result.cardError !== null) {
      return setUnmoved(result);
    }
    arrived(moved);
    void refresh();
  };
  return {board, move, error, announce, asked, moveOnly, started, cancel, unmoved};
};
