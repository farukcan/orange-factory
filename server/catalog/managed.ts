import type {TemplateUpdate} from "../../shared/catalog.js";
import {textOrNull} from "../fs-utils.js";
import {settingsIn, SHARED_SETTINGS} from "../hooks/install.js";
import {CLAUDE_MD, claudeMdBlock, hasOrangeFactoryBlock, withOrangeFactoryBlock} from "./claude-md.js";
import {readConfig} from "./config.js";
import {CARD_NEW_RULE, sha256, withCardNewRule} from "./install.js";

/**
 * Updates of what the panel keeps in step with the templates instead of tracking by hash (docs/spec.md §6): the
 * CLAUDE.md block (when the file has one) and the card command's allow rule (once templates are installed). They
 * are applied, never skipped: the block is marked as the panel's, and templates without their rule make agents ask.
 */

const managed = (file: string, template: string, local: string | null, next: string): TemplateUpdate =>
  ({path: file, template, local, localSha256: local === null ? null : sha256(local), next, changedLocally: false, managed: true});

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
  if (Object.keys((await readConfig()).installed).length === 0 || JSON.stringify(next) === JSON.stringify(settings)) {
    return null;
  }
  return managed(".claude/settings.json", CARD_NEW_RULE, await textOrNull(SHARED_SETTINGS), `${JSON.stringify(next, null, 2)}\n`);
};

export const managedUpdates = async (): Promise<TemplateUpdate[]> =>
  (await Promise.all([claudeMdUpdate(), ruleUpdate()])).filter((update) => update !== null);
