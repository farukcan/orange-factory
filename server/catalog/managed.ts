import type {TemplateUpdate} from "../../shared/catalog.js";
import path from "node:path";
import {CLI_SCRIPT, ROOT} from "../config.js";
import {textOrNull} from "../fs-utils.js";
import {settingsIn, SHARED_SETTINGS} from "../hooks/install.js";
import {CLAUDE_MD, claudeMdBlock, hasOrangeFactoryBlock, withOrangeFactoryBlock} from "./claude-md.js";
import {cliScript} from "./cli-script.js";
import {readConfig} from "./config.js";
import {CARD_NEW_RULE, sha256, withCardNewRule} from "./install.js";

/**
 * Updates of what the panel keeps in step with the templates instead of tracking by hash (docs/spec.md §6): the
 * CLI script and the card command's allow rule (once templates are installed), and the CLAUDE.md block (when the file
 * has one). They are applied, never skipped: the script and the block are the panel's, and templates without their
 * rule make agents ask.
 */

const managed = (file: string, template: string, local: string | null, next: string): TemplateUpdate =>
  ({path: file, template, local, localSha256: local === null ? null : sha256(local), next, changedLocally: false, managed: true});

const installedAny = async (): Promise<boolean> => Object.keys((await readConfig()).installed).length > 0;

const cliScriptUpdate = async (): Promise<TemplateUpdate | null> => {
  const [text, next] = await Promise.all([textOrNull(path.join(ROOT, CLI_SCRIPT)), cliScript()]);
  return text === next || !await installedAny() ? null : managed(CLI_SCRIPT, "cli.mjs", text, next);
};

const claudeMdUpdate = async (): Promise<TemplateUpdate | null> => {
  const project = (await readConfig()).project;
  const text = await textOrNull(CLAUDE_MD);
  if (project === undefined || text === null || !hasOrangeFactoryBlock(text)) {
    return null;
  }
  const next = withOrangeFactoryBlock(text, await claudeMdBlock(project.cardsDir, project.language));
  return next === text ? null : managed("CLAUDE.md", "claude-md.md", text, next);
};

const ruleUpdate = async (): Promise<TemplateUpdate | null> => {
  const settings = await settingsIn(SHARED_SETTINGS);
  const next = withCardNewRule(settings);
  if (!await installedAny() || JSON.stringify(next) === JSON.stringify(settings)) {
    return null;
  }
  return managed(".claude/settings.json", CARD_NEW_RULE, await textOrNull(SHARED_SETTINGS), `${JSON.stringify(next, null, 2)}\n`);
};

export const managedUpdates = async (): Promise<TemplateUpdate[]> =>
  (await Promise.all([cliScriptUpdate(), claudeMdUpdate(), ruleUpdate()])).filter((update) => update !== null);
