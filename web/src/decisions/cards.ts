import type {Card, CardIndex, ClassRole} from "../../../shared/cards";

/** Reading decision cards out of the card index (docs/spec.md §5). Pure. */

/** `media`: images, videos or sounds of the option (project paths from the root, or URLs). */
export type DecisionOption = {title: string; pros: string[]; cons: string[]; media: string[]};

const PRIORITY_RANK: Record<string, number> = {high: 0, normal: 1, low: 2};

export const cardsWithRole = (index: CardIndex, role: ClassRole): Card[] => {
  const paths = new Set(index.classes.filter((cls) => cls.settings?.role === role).map((cls) => cls.path));
  return index.cards.filter((card) => paths.has(card.classPath));
};

export const roleOf = (index: CardIndex, card: Card): ClassRole | null =>
  index.classes.find((cls) => cls.path === card.classPath)?.settings?.role ?? null;

export const fieldText = (value: unknown): string => (typeof value === "string" ? value : "");

/** Human decisions waiting for the human: highest priority first, then the oldest. */
export const pendingHumanDecisions = (index: CardIndex): Card[] =>
  cardsWithRole(index, "human-decision").filter((card) => card.data.status === "pending").sort((a, b) =>
    (PRIORITY_RANK[fieldText(a.data.priority)] ?? 1) - (PRIORITY_RANK[fieldText(b.data.priority)] ?? 1)
      || fieldText(a.data.created).localeCompare(fieldText(b.data.created)));

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);

/** The options an agent wrote; entries without a title are left out (the card shows its schema errors). */
export const optionsOf = (card: Card): DecisionOption[] =>
  (Array.isArray(card.data.options) ? card.data.options : []).flatMap((option: unknown): DecisionOption[] => {
    const value = typeof option === "object" && option !== null ? option as Record<string, unknown> : {};
    return typeof value.title === "string" && value.title !== "" ? [{title: value.title, pros: strings(value.pros), cons: strings(value.cons), media: strings(value.media)}] : [];
  });

