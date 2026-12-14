import {readdir, readFile} from "node:fs/promises";
import {HTTPException} from "hono/http-exception";
import os from "node:os";
import path from "node:path";
import type {AgentSkill} from "../../shared/agent-skills.js";
import {splitMarkdown} from "../../shared/markdown.js";
import {ROOT} from "../config.js";
import {resolveAllowed, USER_PREFIX, type AllowedPath} from "../files/paths.js";
import {claudeConfigDirs} from "./config.js";

/** Every agent and skill of the project and of each account (docs/spec.md §6), for the Agent & Skill page. */

type Folder = {scope: AgentSkill["scope"]; account: string | null; prefix: string};

const absOf = (shown: string): string =>
  (shown.startsWith(USER_PREFIX) ? path.join(os.homedir(), shown.slice(USER_PREFIX.length)) : path.join(ROOT, shown));

const namesIn = async (shown: string): Promise<string[]> =>
  readdir(absOf(shown)).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? [] : Promise.reject(error)));

/** The guard's view of a listed file; null when it is missing or refused (e.g. a link out of the folder): not listed. */
const allowedOrNull = (file: string): Promise<AllowedPath | null> => resolveAllowed(file).catch((error: unknown) =>
  (error instanceof HTTPException && (error.status === 403 || error.status === 404) ? null : Promise.reject(error)));

const entry = async (kind: AgentSkill["kind"], folder: Folder, file: string, fallbackName: string): Promise<[string, AgentSkill] | null> => {
  const allowed = await allowedOrNull(file);
  if (allowed === null) {
    return null;
  }
  const {frontmatter} = splitMarkdown(await readFile(allowed.real, "utf8"));
  const data = frontmatter.kind === "data" ? frontmatter.data as {name?: unknown; description?: unknown} | null : null;
  const name = typeof data?.name === "string" && data.name.trim() !== "" ? data.name.trim() : fallbackName;
  const description = typeof data?.description === "string" ? data.description : "";
  return [allowed.real, {kind, scope: folder.scope, name, description, path: file, accounts: folder.account === null ? [] : [folder.account]}];
};

const entriesIn = async (folder: Folder): Promise<[string, AgentSkill][]> => {
  const agents = (await namesIn(`${folder.prefix}/agents`)).filter((name) => name.endsWith(".md"))
    .map((name) => entry("agent", folder, `${folder.prefix}/agents/${name}`, path.basename(name, ".md")));
  const skills = (await namesIn(`${folder.prefix}/skills`))
    .map((name) => entry("skill", folder, `${folder.prefix}/skills/${name}/SKILL.md`, name));
  return (await Promise.all([...agents, ...skills])).filter((found) => found !== null);
};

/** Project first, then user ones; a file reached from several accounts (linked folders) is listed once. */
export const listAgentSkills = async (): Promise<AgentSkill[]> => {
  const folders: Folder[] = [{scope: "project", account: null, prefix: ".claude"},
    ...claudeConfigDirs().map((dir): Folder => ({scope: "user", account: dir, prefix: dir}))];
  const found = (await Promise.all(folders.map(entriesIn))).flat();
  const byFile = new Map<string, AgentSkill>();
  for (const [real, item] of found) {
    const seen = byFile.get(real);
    byFile.set(real, seen === undefined ? item : {...seen, accounts: [...seen.accounts, ...item.accounts]});
  }
  return [...byFile.values()];
};
