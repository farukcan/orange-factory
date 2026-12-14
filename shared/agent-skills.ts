/**
 * An agent (`<folder>/agents/<name>.md`) or a skill (`<folder>/skills/<name>/SKILL.md`) of the project
 * (.claude/) or of the user (each Claude account's config dir). `path`: the file to open, "~/…" for user
 * ones; `accounts`: the accounts that see a user one (folders linked between accounts list it once).
 */
export type AgentSkill = {
  kind: "agent" | "skill";
  scope: "project" | "user";
  name: string;
  description: string;
  path: string;
  accounts: string[];
};

/** `place`: ".claude" (the project) or an account's config dir ("~/.claude"). */
export type NewAgentSkillRequest = {kind: AgentSkill["kind"]; place: string; name: string; description: string};

/** A catalog agent or skill copied into the project (it is tracked for updates). */
export type CatalogCopyRequest = {kind: AgentSkill["kind"]; name: string};
