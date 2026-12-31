import {mkdir} from "node:fs/promises";
import path from "node:path";
import type {AgentSkill, CatalogCopyRequest, NewAgentSkillRequest} from "../../shared/agent-skills.js";
import type {InstallReport} from "../../shared/catalog.js";
import {withFields} from "../../shared/markdown.js";
import {ensureCliScript} from "../catalog/cli-script.js";
import {readConfig} from "../catalog/config.js";
import {installItems} from "../catalog/install.js";
import {agentItem, catalogNames, skillItem} from "../catalog/items.js";
import {ROOT} from "../config.js";
import {resolveNew} from "../files/paths.js";
import {createFile} from "../files/save.js";
import {fail} from "../http.js";
import {claudeConfigDirs, configDirPath} from "./config.js";

/** New agents and skills (docs/spec.md §6): from a blank form, or copied from the catalog into the project. */

const FOLDER: Record<AgentSkill["kind"], string> = {agent: "agents", skill: "skills"};

/** The file a new one gets: <place>/agents/<name>.md or <place>/skills/<name>/SKILL.md (those folders are made here). */
const newFile = async (request: NewAgentSkillRequest): Promise<string> => {
  if (request.place !== ".claude" && !claudeConfigDirs().includes(request.place)) {
    fail(400, `${request.place} is neither .claude nor a Claude account (${claudeConfigDirs().join(", ")})`);
  }
  const base = request.place === ".claude" ? path.join(ROOT, ".claude") : configDirPath(request.place);
  await mkdir(path.join(base, FOLDER[request.kind]), {recursive: true});
  if (request.kind === "agent") {
    return `${request.place}/agents/${request.name}.md`;
  }
  const folder = await resolveNew(`${request.place}/skills/${request.name}`);
  await mkdir(folder.real).catch((error: NodeJS.ErrnoException) =>
    (error.code === "EEXIST" ? fail(409, `${folder.rel} already exists`) : Promise.reject(error)));
  return `${folder.rel}/SKILL.md`;
};

export const createAgentSkill = async (request: NewAgentSkillRequest): Promise<{path: string}> =>
  createFile({path: await newFile(request), text: `${withFields("", {name: request.name, description: request.description})}\n`});

/** Catalog templates name the card folder ({{dir}}): the project must be set up (Init) first. */
export const copyFromCatalog = async (request: CatalogCopyRequest): Promise<InstallReport> => {
  const known = await catalogNames(FOLDER[request.kind]);
  if (!known.includes(request.name)) {
    fail(400, `${request.name} is not a catalog ${request.kind}; the catalog has: ${known.join(", ")}`);
  }
  const project = (await readConfig()).project;
  if (project === undefined) {
    return fail(409, "the project is not set up yet: run Init first (catalog agents and skills name its card folder)");
  }
  const report = await installItems([request.kind === "agent" ? agentItem(request.name) : skillItem(request.name)], project.cardsDir);
  // A project set up by an older version has no script yet, and the copy's commands name it.
  await ensureCliScript();
  return report;
};
