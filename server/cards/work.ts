import type {CardClass, WorkEvent} from "../../shared/cards.js";
import {eolOf, splitMarkdown, withFields} from "../../shared/markdown.js";
import {QA_AGENT, QA_FIELD, type CardMove} from "../../shared/work.js";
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

/** `text` with a line at the end saying what the panel did (or could not do). Pure. */
export const noted = (text: string, note: string, at: Date): string => {
  const eol = eolOf(text);
  const body = text.replace(/\s*$/, eol);
  const line = `- panel: ${note} · ${stamp(at)}${eol}`;
  // Right under an earlier line of the panel's it stays one list.
  return /\n- panel: .*\r?\n$/.test(body) ? `${body}${line}` : `${body}${eol}${line}`;
};

/** `text` with the move made and a line at the end saying the panel made it. Pure. */
export const moved = (text: string, field: string, move: NonNullable<CardMove>, by: string, at: Date): string =>
  noted(withFields(text, {[field]: move.to}), `${move.from} → ${move.to} · ${by}`, at);

/** Leaves a line on the card for something the panel could not do: the human sees it where the work is. */
export const noteOnCard = (cardPath: string, note: string): Promise<void> => rewriteCard(cardPath, (text) => noted(text, note, new Date()));

/** Reads the card again at the moment of writing: `next` decides from its frontmatter then. `by` names the mover on the card. */
const applyMove = async (cls: CardClass, cardPath: string, by: string, next: (data: Record<string, unknown>) => CardMove): Promise<CardMove> => {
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
    move = next((frontmatter.data ?? {}) as Record<string, unknown>);
    return move === null ? text : moved(text, field, move, by, new Date());
  });
  return move;
};

/** An agent that moved the card meanwhile keeps its status. */
export const applyWork = (cls: CardClass, cardPath: string, event: WorkEvent): Promise<CardMove> =>
  applyMove(cls, cardPath, `work.${event}`, (data) => nextMove(cls, data, event));

/** The human's own move to the stage `to`, from the status `from` it had when they asked; one changed while the session started is refused, not overwritten. */
export const applyStage = (cls: CardClass, cardPath: string, from: unknown, to: string): Promise<CardMove> =>
  applyMove(cls, cardPath, "kanban", (data) => {
    const now = data[cls.settings?.work?.field ?? ""];
    if (now === to) {
      return null;
    }
    return now === from ? {from: String(from ?? "—"), to} : fail(409, `${cardPath} was moved to ${String(now)} meanwhile, not to ${to}`);
  });

/** Empties the card's QA result when the QA agent is about to judge it again, so an old one is never taken for the new (MD-042). */
export const clearQa = async (cls: CardClass, cardPath: string, agent: string | null): Promise<void> => {
  if (agent !== QA_AGENT || cls.schema?.properties[QA_FIELD] === undefined) {
    return;
  }
  await rewriteCard(cardPath, (text) => {
    const {frontmatter} = splitMarkdown(text);
    if (frontmatter.kind !== "data") {
      return fail(409, `${cardPath} has no valid frontmatter: its ${QA_FIELD} was not removed`);
    }
    const old = (frontmatter.data as Record<string, unknown> | null)?.[QA_FIELD];
    return old === undefined ? text : noted(withFields(text, {[QA_FIELD]: undefined}), `${QA_FIELD}: ${String(old)} → — · QA started`, new Date());
  });
};
