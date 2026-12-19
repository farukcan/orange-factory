import {readdir, readFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {splitMarkdown} from "../../shared/markdown.js";

/**
 * Agents a new session can start as (`claude --agent <name>`): the project's .claude/agents/ and
 * the user's ~/.claude/agents/. An agent is named by its frontmatter `name`, else its file name.
 * `folder` is the main folder or a worktree, which has only the agents committed in its branch.
 */

/** An agent name goes on the command line: a plain name only, never something that reads as a flag. */
export const AGENT_NAME = /^[\w.:][\w.:-]*$/;

const nameOf = (file: string, text: string): string => {
  const {frontmatter} = splitMarkdown(text);
  const data = frontmatter.kind === "data" ? frontmatter.data as {name?: unknown} | null : null;
  return typeof data?.name === "string" && data.name.trim() !== "" ? data.name.trim() : path.basename(file, ".md");
};

const agentsIn = async (dir: string): Promise<string[]> => {
  const names = await readdir(dir).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? [] : Promise.reject(error)));
  const files = names.filter((name) => name.endsWith(".md")).map((name) => path.join(dir, name));
  return Promise.all(files.map(async (file) => nameOf(file, await readFile(file, "utf8"))));
};

export const listAgents = async (folder: string): Promise<string[]> => {
  const found = await Promise.all([path.join(folder, ".claude", "agents"), path.join(os.homedir(), ".claude", "agents")].map(agentsIn));
  return [...new Set(found.flat())].filter((name) => AGENT_NAME.test(name)).sort();
};
