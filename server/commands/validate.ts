import path from "node:path";
import {loadCardIndex} from "../cards/load.js";
import {ROOT} from "../config.js";
import {REDIRECTED_FROM} from "../main-folder.js";
import {pathArg} from "./pathArg.js";

/**
 * `orange-factory validate [path]`: every card checked against its class schema and its links
 * (docs/spec.md §3.3), optionally only under `path`. One line per problem; exit 1 if any.
 */

/** From a worktree the relative path would name its stale copy. */
const shown = (rel: string): string => (REDIRECTED_FROM === null ? rel : path.join(ROOT, rel));

export const validateCommand = async (scope: string | null): Promise<number> => {
  const index = await loadCardIndex();
  const base = scope === null ? null : pathArg(scope);
  const inScope = (rel: string): boolean => base === null || base === "" || base === "." || rel === base || rel.startsWith(`${base}/`);
  const classes = index.classes.filter((cls) => inScope(cls.path));
  const cards = index.cards.filter((card) => inScope(card.path));
  const broken = classes.filter((cls) => cls.error !== null);
  const invalid = cards.filter((card) => card.errors.length > 0);
  classes.forEach((cls) => cls.warnings.forEach((warning) => console.log(`${shown(cls.path)}/: warning: ${warning}`)));
  broken.forEach((cls) => console.log(`${shown(cls.path)}/: ${cls.error}`));
  invalid.forEach((card) => card.errors.forEach((error) => console.log(`${shown(card.path)}: ${error}`)));
  console.log(`${cards.length} cards in ${classes.length} classes: ${invalid.length} invalid, ${broken.length} broken classes`);
  return broken.length + invalid.length > 0 ? 1 : 0;
};
