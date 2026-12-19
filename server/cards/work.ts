import type {CardClass, WorkEvent} from "../../shared/cards.js";
import {splitMarkdown, withFields} from "../../shared/markdown.js";
import type {CardMove} from "../../shared/work.js";
import {fail} from "../http.js";
import {rewriteCard} from "./rewrite.js";

/**
 * The status changes the panel itself makes on a card (MD-015, MD-019). No status is named here: the
 * class's `work` map says which one follows which. A card whose status is not in the map stays as it is.
 */

/** The move `event` makes from the frontmatter `data`. Pure. */
export const nextMove = (cls: CardClass, data: Record<string, unknown>, event: WorkEvent): CardMove => {
  const work = cls.settings?.work ?? null;
  const from = work === null ? null : data[work.field];
  const moves = work?.[event] ?? {};
  return typeof from === "string" && Object.hasOwn(moves, from) ? {from, to: moves[from]} : null;
};

const stamp = (at: Date): string => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")} `
  + `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;

/** `text` with the move made and a line at the end saying the panel made it. Pure. */
export const moved = (text: string, field: string, move: NonNullable<CardMove>, event: WorkEvent, at: Date): string => {
  const body = withFields(text, {[field]: move.to}).replace(/\s*$/, "\n");
  const line = `- panel: ${move.from} → ${move.to} · work.${event} · ${stamp(at)}\n`;
  // Right under an earlier line of the panel's it stays one list.
  return /\n- panel: .*\n$/.test(body) ? `${body}${line}` : `${body}\n${line}`;
};

/** Reads the card again at the moment of writing: an agent that moved it meanwhile keeps its status. */
export const applyWork = async (cls: CardClass, cardPath: string, event: WorkEvent): Promise<CardMove> => {
  const field = cls.settings?.work?.field;
  if (field === undefined) {
    return null;
  }
  let move: CardMove = null;
  await rewriteCard(cardPath, (text) => {
    const {frontmatter} = splitMarkdown(text);
    if (frontmatter.kind !== "data") {
      return fail(409, `${cardPath} has no valid frontmatter: its ${field} was not changed`);
    }
    move = nextMove(cls, (frontmatter.data ?? {}) as Record<string, unknown>, event);
    return move === null ? text : moved(text, field, move, event, new Date());
  });
  return move;
};
