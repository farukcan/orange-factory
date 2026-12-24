import {readdir, readFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {splitMarkdown} from "../../shared/markdown.js";
import type {AgentOption} from "../../shared/sessions.js";

/**
 * Agents a new session can start as (`claude --agent <name>`): the project's .claude/agents/ and
 * the user's ~/.claude/agents/. An agent is named by its frontmatter `name`, else its file name.
 * Of two with one name the project's counts, as in Claude Code. `folder` is the main folder or a worktree,
 * which has only the agents committed in its branch.
 */

/** An agent name goes on the command line: a plain name only, never something that reads as a flag. */
export const AGENT_NAME = /^[\w.:][\w.:-]*$/;

const textOf = (value: unknown): string | null => (typeof value === "string" && value.trim() !== "" ? value.trim() : null);

const agentOf = (file: string, text: string): AgentOption => {
  const {frontmatter} = splitMarkdown(text);
  const data = frontmatter.kind === "data" ? frontmatter.data as {name?: unknown; model?: unknown} | null : null;
  const model = textOf(data?.model);
  return {name: textOf(data?.name) ?? path.basename(file, ".md"), model: model === "inherit" ? null : model};
};

const agentsIn = async (dir: string): Promise<AgentOption[]> => {
  const names = await readdir(dir).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? [] : Promise.reject(error)));
  const files = names.filter((name) => name.endsWith(".md")).map((name) => path.join(dir, name));
  return Promise.all(files.map(async (file) => agentOf(file, await readFile(file, "utf8"))));
};

export const listAgents = async (folder: string): Promise<AgentOption[]> => {
  const found = await Promise.all([path.join(os.homedir(), ".claude", "agents"), path.join(folder, ".claude", "agents")].map(agentsIn));
  // The project's come last, so they replace the user's of the same name.
  return [...new Map(found.flat().map((agent) => [agent.name, agent])).values()]
    .filter(({name}) => AGENT_NAME.test(name)).sort((a, b) => (a.name < b.name ? -1 : 1));
};
