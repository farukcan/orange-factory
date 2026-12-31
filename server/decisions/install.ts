import {mkdir} from "node:fs/promises";
import type {InstallReport, Language} from "../../shared/catalog.js";
import {writeCliScript} from "../catalog/cli-script.js";
import {allowCardNew, CARD_NEW_RULE, installItems, requireProjectFolder} from "../catalog/install.js";
import {classItem, skillItem} from "../catalog/items.js";
import {CLI_SCRIPT} from "../config.js";
import {resolveAllowed, resolveNew} from "../files/paths.js";

/**
 * Installs the decision and meeting card classes into <folder>/ (in `language`) and the of-decide / of-meeting
 * skills (docs/spec.md §5), with the catalog's install rules and tracking (§6), plus the CLI script and the card-new allow rule.
 */

const CLASSES = ["agent-decisions", "meeting-decisions", "human-decisions", "meetings"];
const SKILLS = ["of-decide", "of-meeting"];

export const installDecisions = async (folder: string, language: Language): Promise<InstallReport> => {
  requireProjectFolder(folder);
  await mkdir((await resolveNew(folder)).real, {recursive: true});
  // Checked again once it exists: a folder that was already there may be a link out of the project.
  const base = await resolveAllowed(folder);
  const report = await installItems([...CLASSES.map((name) => classItem(language, name, base.rel)), ...SKILLS.map(skillItem)], base.rel);
  const extra = [...await writeCliScript() ? [CLI_SCRIPT] : [], ...await allowCardNew() ? [`.claude/settings.json ${CARD_NEW_RULE}`] : []];
  return {...report, created: [...report.created, ...extra]};
};
