import {mkdir, readFile} from "node:fs/promises";
import path from "node:path";
import {parse} from "yaml";
import {z} from "zod";
import type {InitOptions, InitRequest, InitResult} from "../../shared/catalog.js";
import {CLI_SCRIPT, ROOT, TEMPLATES_DIR} from "../config.js";
import {resolveAllowed, resolveNew} from "../files/paths.js";
import {statOrNull} from "../fs-utils.js";
import {fail} from "../http.js";
import {planStart, startPlanned} from "../sessions/start-request.js";
import {writeClaudeMdBlock} from "./claude-md.js";
import {writeCliScript} from "./cli-script.js";
import {readConfig, writeConfig} from "./config.js";
import {allowCardNew, CARD_NEW_RULE, installItems, requireProjectFolder} from "./install.js";
import {agentItem, catalogNames, classItem, skillItem} from "./items.js";

/**
 * Init (docs/spec.md §6): installs the chosen classes and agents and every Orange Factory skill, allows
 * `card new`, writes the CLAUDE.md block and the setup, then starts `/of-init` with the form's answers.
 * Every check (names, relation targets, the session's settings) runs before anything is written.
 */

const relationsSchema = z.object({relations: z.record(z.string(), z.string()).default({})});

export const initOptions = async (): Promise<InitOptions> => ({
  project: (await readConfig()).project ?? null,
  folderName: path.basename(ROOT),
  classes: await catalogNames("cards/en"),
  agents: await catalogNames("agents"),
  skills: await catalogNames("skills"),
});

const requireKnown = (kind: string, picked: string[], known: string[]): void => {
  const unknown = picked.filter((name) => !known.includes(name));
  if (unknown.length > 0) {
    fail(400, `unknown ${kind}: ${unknown.join(", ")}; the catalog has: ${known.join(", ")}`);
  }
};

/** Relation targets of the picked classes that are neither picked nor already in the card folder. */
const missingTargets = async (request: InitRequest): Promise<string[]> => {
  const targets = await Promise.all(request.classes.map(async (name) => Object.values(relationsSchema.parse(
    parse(await readFile(path.join(TEMPLATES_DIR, "cards", request.language, name, "index.yaml"), "utf8"))).relations)));
  const outside = [...new Set(targets.flat())].filter((target) => !request.classes.includes(target));
  const there = await Promise.all(outside.map((target) => statOrNull(path.join(ROOT, request.cardsDir, target))));
  return outside.filter((_, i) => there[i] === null);
};

const firstAnswers = (request: InitRequest): string => [
  `Project: ${request.name}`, `Product: ${request.product}`, `Audience: ${request.audience}`, `Stack: ${request.stack}`,
].filter((line) => !line.endsWith(": ")).join("\n");

export const initProject = async (request: InitRequest, panelUrl: string): Promise<InitResult> => {
  requireProjectFolder(request.cardsDir);
  const options = await initOptions();
  requireKnown("classes", request.classes, options.classes);
  requireKnown("agents", request.agents, options.agents);
  const missing = await missingTargets(request);
  if (missing.length > 0) {
    fail(400, `the picked classes link to classes that are neither picked nor in ${request.cardsDir}/: ${missing.join(", ")}`);
  }
  const start = {...request.session, prompt: `/of-init ${firstAnswers(request)}`, resumeId: null};
  const plan = await planStart(start);
  await mkdir((await resolveNew(request.cardsDir)).real, {recursive: true});
  // Checked again once it exists: a folder that was already there may be a link out of the project.
  const dir = (await resolveAllowed(request.cardsDir)).rel;
  const report = await installItems([
    ...request.classes.map((name) => classItem(request.language, name, dir)),
    ...request.agents.map(agentItem),
    ...options.skills.map(skillItem),
  ], dir);
  const extra = [...await writeCliScript() ? [CLI_SCRIPT] : [], ...await allowCardNew() ? [`.claude/settings.json ${CARD_NEW_RULE}`] : [], ...await writeClaudeMdBlock(dir, request.language) ? ["CLAUDE.md"] : []];
  await writeConfig({...await readConfig(), project: {name: request.name, language: request.language, cardsDir: dir}});
  const sessionId = await startPlanned(start, plan, panelUrl);
  return {report: {...report, created: [...report.created, ...extra]}, sessionId};
};
