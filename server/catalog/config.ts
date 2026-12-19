import {mkdir, rename, writeFile} from "node:fs/promises";
import path from "node:path";
import {parse, stringify} from "yaml";
import {z} from "zod";
import {LANGUAGES} from "../../shared/catalog.js";
import {STATE_DIR} from "../config.js";
import {USER_PREFIX} from "../files/paths.js";
import {textOrNull} from "../fs-utils.js";

/**
 * .orange-factory/config.yaml (docs/spec.md §6): the project as Init set it up (absent before Init) and every
 * template file installed from the catalog, keyed by its project path: the template it came from, the
 * `{{dir}}` written into it and the sha256 it had then. Updates compare against that hash. The human may add
 * `worktree.setup`.
 */

export const CONFIG_FILE = path.join(STATE_DIR, "config.yaml");

// config.yaml is committed: a template must be a catalog file (never a path out of the package), a target and the
// card folder must be project paths (never "~/": a cloned repo must not steer writes into the user's accounts).
const TEMPLATE = /^(cards\/(tr|en)\/[a-z0-9-]+\/(schema\.yaml|index\.yaml|index\.md)|agents\/[a-z0-9-]+\.md|skills\/[a-z0-9-]+\/SKILL\.md)$/;
const projectPath = z.string().min(1).refine((value) => !value.startsWith(USER_PREFIX), "must be a project path, not ~/…");
const installedSchema = z.object({template: z.string().regex(TEMPLATE), dir: projectPath, sha256: z.string().regex(/^[0-9a-f]{64}$/)});
const configSchema = z.object({
  project: z.object({name: z.string().min(1), language: z.enum(LANGUAGES), cardsDir: projectPath}).optional(),
  installed: z.record(projectPath, installedSchema),
  // `setup`: a shell command run once in every new worktree (SPEC-003), e.g. "npm ci".
  worktree: z.object({setup: z.string().trim().min(1)}).optional(),
});

export type InstalledFile = z.infer<typeof installedSchema>;
export type ProjectConfig = NonNullable<z.infer<typeof configSchema>["project"]>;
export type OfConfig = z.infer<typeof configSchema>;

export const readConfig = async (): Promise<OfConfig> => {
  const text = await textOrNull(CONFIG_FILE);
  if (text === null) {
    return {installed: {}};
  }
  const result = configSchema.safeParse(parse(text));
  if (!result.success) {
    throw new Error(`${CONFIG_FILE} is not a valid Orange Factory config: ${z.prettifyError(result.error)}`);
  }
  return result.data;
};

export const writeConfig = async (config: OfConfig): Promise<void> => {
  await mkdir(STATE_DIR, {recursive: true});
  // Written whole, then renamed: a crash never leaves a half-written config behind.
  await writeFile(`${CONFIG_FILE}.tmp`, stringify(config));
  await rename(`${CONFIG_FILE}.tmp`, CONFIG_FILE);
};
