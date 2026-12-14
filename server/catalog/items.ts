import {readdir} from "node:fs/promises";
import path from "node:path";
import type {Language} from "../../shared/catalog.js";
import {TEMPLATES_DIR} from "../config.js";

/**
 * Catalog entries (templates/, docs/spec.md §6) and where each lands in the project. `target`: the class or
 * skill folder, or the agent file, whose presence means the project already has one of that name.
 * Paths: templates relative to templates/, targets to the project root.
 */

export type CatalogFile = {template: string; target: string};
export type CatalogItem = {target: string; files: CatalogFile[]};

const CLASS_FILES = ["schema.yaml", "index.yaml", "index.md"];

export const classItem = (language: Language, name: string, dir: string): CatalogItem => ({
  target: `${dir}/${name}`,
  files: CLASS_FILES.map((file) => ({template: `cards/${language}/${name}/${file}`, target: `${dir}/${name}/${file}`})),
});

export const agentItem = (name: string): CatalogItem => ({
  target: `.claude/agents/${name}.md`,
  files: [{template: `agents/${name}.md`, target: `.claude/agents/${name}.md`}],
});

export const skillItem = (name: string): CatalogItem => ({
  target: `.claude/skills/${name}`,
  files: [{template: `skills/${name}/SKILL.md`, target: `.claude/skills/${name}/SKILL.md`}],
});

/** Names in a catalog folder (`cards/tr`, `agents`, `skills`), agents without their `.md`. */
export const catalogNames = async (folder: string): Promise<string[]> =>
  (await readdir(path.join(TEMPLATES_DIR, folder))).map((name) => name.replace(/\.md$/, "")).sort();
