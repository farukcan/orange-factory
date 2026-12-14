import {mkdir, readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import type {InstallReport} from "../../shared/decisions.js";
import {ROOT, TEMPLATES_DIR} from "../config.js";
import {resolveAllowed, resolveNew} from "../files/paths.js";
import {settingsIn, SHARED_SETTINGS} from "../hooks/install.js";
import {allowsRule, withAllowRule} from "../hooks/settings.js";

/**
 * Copies the decision and meeting card classes into <folder>/ and the of-decide / of-meeting skills
 * into .claude/skills/ (docs/spec.md §5). A class or skill whose folder exists stays as it is
 * (updating one is M4's diff). Templates name their folder as {{dir}}, written in on the way.
 * The skills open cards with `npx … card new`: .claude/settings.json allows it (CARD_NEW_RULE), so agents run it in any permission mode.
 */

const CARD_NEW_RULE = "Bash(npx -y github:farukcan/orange-factory card new:*)";

const CLASSES = ["agent-decisions", "meeting-decisions", "human-decisions", "meetings"];
const CLASS_FILES = ["schema.yaml", "index.yaml", "index.md"];
const SKILLS = ["of-decide", "of-meeting"];

type Copy = {from: string; to: string; rel: string; files: string[]};

/** mkdir that reports whether it made the folder: an existing one is not an error, only not ours. */
const madeDir = (abs: string): Promise<boolean> =>
  mkdir(abs).then(() => true, (error: NodeJS.ErrnoException) => (error.code === "EEXIST" ? false : Promise.reject(error)));

/** Adds the card-new rule to the shared settings (beside the skills that need it); false: it was there. */
const allowCardNew = async (): Promise<boolean> => {
  const settings = await settingsIn(SHARED_SETTINGS);
  if (allowsRule(settings, CARD_NEW_RULE)) {
    return false;
  }
  await writeFile(SHARED_SETTINGS, `${JSON.stringify(withAllowRule(settings, CARD_NEW_RULE), null, 2)}\n`);
  return true;
};

const copyFolder = async (copy: Copy, dir: string): Promise<boolean> => {
  if (!await madeDir(copy.to)) {
    return false;
  }
  await Promise.all(copy.files.map(async (name) => writeFile(path.join(copy.to, name),
    (await readFile(path.join(copy.from, name), "utf8")).replaceAll("{{dir}}", dir), {flag: "wx"})));
  return true;
};

export const installDecisions = async (folder: string): Promise<InstallReport> => {
  await madeDir((await resolveNew(folder)).real);
  // Checked again once it exists: a folder that was already there may be a link out of the project.
  const base = await resolveAllowed(folder);
  const skills = path.join(ROOT, ".claude", "skills");
  await mkdir(skills, {recursive: true});
  const copies: Copy[] = [
    ...CLASSES.map((name) => ({from: path.join(TEMPLATES_DIR, "cards", name), to: path.join(base.real, name), rel: `${base.rel}/${name}`, files: CLASS_FILES})),
    ...SKILLS.map((name) => ({from: path.join(TEMPLATES_DIR, "skills", name), to: path.join(skills, name), rel: `.claude/skills/${name}`, files: ["SKILL.md"]})),
  ];
  const made = await Promise.all(copies.map((copy) => copyFolder(copy, base.rel)));
  const rule = {rel: `.claude/settings.json ${CARD_NEW_RULE}`, made: await allowCardNew()};
  const all = [...copies.map((copy, i) => ({rel: copy.rel, made: made[i]})), rule];
  return {created: all.filter((item) => item.made).map((item) => item.rel), existing: all.filter((item) => !item.made).map((item) => item.rel)};
};
