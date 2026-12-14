import type {CardSchema} from "../../../shared/cards";

/**
 * The frontmatter Claude Code reads from an agent (`.claude/agents/<name>.md`) and a skill (`SKILL.md`),
 * as form fields. Fields left empty stay out of the file; anything else in it shows as outside the schema.
 */

const MODELS = ["inherit", "opus", "sonnet", "haiku", "fable"];

export const AGENT_SCHEMA: CardSchema = {
  required: ["name", "description"],
  properties: {
    name: {type: "string", description: "lowercase-with-dashes"},
    description: {type: "string", description: "When Claude should hand work to this agent"},
    model: {enum: MODELS},
    tools: {type: "string", description: "Comma separated; empty: every tool"},
    color: {enum: ["red", "blue", "green", "yellow", "purple", "orange", "pink", "cyan"]},
  },
};

export const SKILL_SCHEMA: CardSchema = {
  required: ["name", "description"],
  properties: {
    name: {type: "string", description: "lowercase-with-dashes"},
    description: {type: "string", description: "What it does and when Claude should use it"},
    "argument-hint": {type: "string"},
    "allowed-tools": {type: "string", description: "Comma separated"},
    model: {enum: MODELS},
  },
};
