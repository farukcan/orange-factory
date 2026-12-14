import type {AgentSkill} from "../../../shared/agent-skills";

/** Where a new agent or skill goes, and the prompt of the panel session that writes it ("Write with Claude"). */

export const newFilePath = (kind: AgentSkill["kind"], place: string, name: string): string =>
  (kind === "agent" ? `${place}/agents/${name}.md` : `${place}/skills/${name}/SKILL.md`);

export const writePrompt = (kind: AgentSkill["kind"], place: string, name: string, recipe: string): string => [
  `Write a new Claude Code ${kind} named "${name}" at ${newFilePath(kind, place, name)} (create the file; do not touch other files).`,
  `What it should do: ${recipe}`,
  kind === "agent"
    ? "Format: YAML frontmatter with name, description (when Claude should hand work to it), and model / tools only if they matter; then a short system prompt for the role."
    : "Format: YAML frontmatter with name and description (what it does and when to use it); then concise instructions. Add more files to its folder only if they are needed.",
  "Write it in English, short and specific. Ask me if something essential is unclear.",
].join("\n");
