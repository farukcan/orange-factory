import type {ContextCategory} from "../../../../shared/context";
import type {BarPart} from "../../components/ui";
import {tokens} from "../../format";

/**
 * Colour of each context category, fixed by what the category is, never by its rank: the
 * conversation in accent, one hue per kind of load sent with every request, the compaction
 * reserve neutral and the free window as the bar's own hatch. The modal's detail lists reuse
 * these, so a memory file's bar is the colour of the memory row.
 */

export const COLOR = {
  messages: "var(--accent)",
  memory: "var(--blue)",
  skills: "var(--yellow)",
  mcp: "var(--green)",
  system: "var(--ink)",
} as const;

const COLOR_BY_ID: Record<string, string> = {
  messages: COLOR.messages,
  memory_files: COLOR.memory,
  skills: COLOR.skills,
  mcp_tools: COLOR.mcp, mcp_instructions: COLOR.mcp, mcp_tools_deferred: COLOR.mcp,
  system_prompt: COLOR.system, system_tools: COLOR.system, system_tools_deferred: COLOR.system, custom_agents: COLOR.system,
};

// An id a later CLI adds counts as absent (the CLI's own rule): its row is drawn by kind alone.
const COLOR_BY_KIND: Record<ContextCategory["kind"], string> = {
  used: "var(--muted)", deferred: "var(--muted)", buffer: "var(--alu-dark)", free: "var(--hatch), var(--alu)",
};


export const categoryColor = (category: ContextCategory): string =>
  (category.kind === "used" || category.kind === "deferred" ? COLOR_BY_ID[category.id ?? ""] : undefined) ?? COLOR_BY_KIND[category.kind];

const BAR_ORDER: Record<ContextCategory["kind"], number> = {used: 0, free: 1, buffer: 2, deferred: 3};

/** The window bar: what is in it, then the free window, then the compaction reserve at its end. Deferred rows sit outside the window. */
export const windowParts = (categories: ContextCategory[]): BarPart[] =>
  categories.filter((category) => category.kind !== "deferred")
    .sort((a, b) => BAR_ORDER[a.kind] - BAR_ORDER[b.kind])
    .map((category) => ({key: category.id ?? category.name, label: `${category.name} ${tokens(category.tokens)}`,
      value: category.tokens, color: categoryColor(category)}));
