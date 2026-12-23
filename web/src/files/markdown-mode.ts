/** How a markdown file or body is shown, and which way it opens: the last choice, remembered in this browser. */

export type MarkdownMode = "visual" | "preview" | "source";
export type ModePlace = "document" | "new-card";

export const isMarkdown = (path: string): boolean => /\.(md|markdown)$/i.test(path);

// Agents and skills are prompts: no visual editor (STORY-008). "~/" names only user-level ones.
const AGENT_OR_SKILL = /^~\/|(^|\/)\.claude\/(agents|skills)\//;

export const modesOf = (path: string): MarkdownMode[] => AGENT_OR_SKILL.test(path) ? ["preview", "source"] : ["visual", "preview", "source"];

const FIRST: Record<ModePlace, MarkdownMode> = {document: "preview", "new-card": "source"};
const storageKey = (place: ModePlace): string => `orange-factory.markdown-mode.${place}`;

export const modeFrom = (stored: string | null, path: string, place: ModePlace): MarkdownMode =>
  modesOf(path).find((mode) => mode === stored) ?? FIRST[place];

export const openingMode = (path: string, place: ModePlace): MarkdownMode => modeFrom(localStorage.getItem(storageKey(place)), path, place);

export const rememberMode = (place: ModePlace, mode: MarkdownMode): void => {
  // A new card has nothing to preview yet: it opens in the last mode one could write in.
  if (place !== "new-card" || mode !== "preview") {
    localStorage.setItem(storageKey(place), mode);
  }
};
