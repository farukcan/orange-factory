import type {Language} from "./catalog.js";

/** The first message of a session started on a card: the start dialog's and the server's, so `work start` sends what the dialog would. */

type WorkPrompt = {work: (cardId: string, path: string) => string; byAgent: (field: string, to: string) => string};

export const WORK_PROMPTS: Record<Language, WorkPrompt> = {
  tr: {
    work: (cardId, path) => `${cardId} kartındaki işi yap: ${path}`,
    byAgent: (field, to) => `İşin bitince kartın \`${field}\` alanını \`${to}\` yap.`,
  },
  en: {
    work: (cardId, path) => `Do the work on card ${cardId}: ${path}`,
    byAgent: (field, to) => `When your work is done, set the card's \`${field}\` field to \`${to}\`.`,
  },
};
