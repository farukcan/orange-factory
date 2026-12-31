import type {SessionSettings} from "./sessions.js";

/** The template catalog a project installs from (docs/spec.md §6). */

export const LANGUAGES = ["tr", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

/**
 * What an install did with each class, agent or skill: created it, found it identical to its template
 * (tracked from now on), or found its own version there (left as it is, not tracked).
 */
export type InstallReport = {created: string[]; tracked: string[]; local: string[]};

export const isLanguage = (value: string): value is Language => (LANGUAGES as readonly string[]).includes(value);

/** The project as Init set it up (.orange-factory/config.yaml `project`). */
export type ProjectSetup = {name: string; language: Language; cardsDir: string};

/** The current setup (null before Init), the project folder's name, and the catalog to pick from. */
export type InitOptions = {project: ProjectSetup | null; folderName: string; classes: string[]; agents: string[]; skills: string[]};

/** The Init form: the setup, the first answers for `/of-init` (empty when not known yet), what to install, the session. */
export type InitRequest = ProjectSetup & {
  product: string;
  audience: string;
  stack: string;
  classes: string[];
  agents: string[];
  session: SessionSettings;
};

export type InitResult = {report: InstallReport; sessionId: string};

/**
 * An installed template file whose catalog version changed. `local`: the file now (null: deleted), and
 * `localSha256` the version applying must start from; `changedLocally`: it differs from what was installed.
 * `managed`: the CLI script, the CLAUDE.md block or the card command's allow rule, kept in step with the templates (never skipped).
 */
export type TemplateUpdate = {
  path: string; template: string; local: string | null; localSha256: string | null; next: string; changedLocally: boolean; managed: boolean;
};

/** Apply (back up, overwrite) or skip (keep the local file; this template version counts as seen). */
export type TemplateUpdateRequest = {path: string; localSha256: string | null};
