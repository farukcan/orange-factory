import {readdir} from "node:fs/promises";
import path from "node:path";
import {fail} from "../http.js";
import {isHiddenName, resolveAllowed} from "../files/paths.js";

/** The files of one skill folder (docs/spec.md §6), for the skill editor's tree: SKILL.md and whatever it ships. */

// .claude/skills/<name> or ~/.claude…/skills/<name>
const SKILL_FOLDER = /^(\.claude|~\/\.claude[^/]*)\/skills\/[^/]+$/;
const MAX_FILES = 500;

// shortcut: walks the whole folder before filtering; a skill with a huge vendored tree is slow. Prune hidden folders while walking if one shows up.
export const listSkillFiles = async (folder: string): Promise<string[]> => {
  if (!SKILL_FOLDER.test(folder)) {
    fail(400, `${folder} is not a skill folder (.claude/skills/<name> or ~/<account>/skills/<name>)`);
  }
  const base = await resolveAllowed(folder);
  const entries = await readdir(base.real, {recursive: true, withFileTypes: true});
  const files = entries.filter((entry) => entry.isFile())
    .map((entry) => path.relative(base.real, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"))
    .filter((rel) => !rel.split("/").some(isHiddenName))
    .sort();
  if (files.length > MAX_FILES) {
    fail(413, `${folder} has ${files.length} files; the editor lists at most ${MAX_FILES}`);
  }
  return files.map((rel) => `${base.rel}/${rel}`);
};
