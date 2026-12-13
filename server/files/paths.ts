import {realpath} from "node:fs/promises";
import path from "node:path";
import {ROOT} from "../config.js";
import {fail} from "../http.js";

/**
 * The whole project is browsable and editable, except secrets, dependency folders, git internals
 * and the panel's own cache, whatever path a request names.
 */

const HIDDEN_NAMES: ReadonlySet<string> = new Set([".ds_store", "node_modules", ".venv", "__pycache__", ".git"]);
const ENV_FILE = /^\.env(\..+)?$/i;
const CACHE_REL = ".orange-factory/cache";

// Lowercased: APFS matches names case-insensitively, so ".GIT" opens ".git".
export const isHiddenName = (name: string): boolean => HIDDEN_NAMES.has(name.toLowerCase()) || ENV_FILE.test(name);

/** A project-relative path (forward slashes) that must never be listed or opened. */
export const isHiddenPath = (rel: string): boolean => {
  const lower = rel.toLowerCase();
  return rel.split("/").some(isHiddenName) || lower === CACHE_REL || lower.startsWith(`${CACHE_REL}/`);
};

/** `real` is the resolved file: writes go there, never through a link swapped in after the check. */
export type AllowedPath = {abs: string; real: string; rel: string};

const realOrMissing = (target: string, requested: string): Promise<string> =>
  realpath(target).catch((error: NodeJS.ErrnoException) =>
    (error.code === "ENOENT" ? fail(404, `${requested} does not exist`) : Promise.reject(error)));

const relOf = (requested: string): {abs: string; rel: string} => {
  const abs = path.resolve(ROOT, requested);
  const rel = path.relative(ROOT, abs).split(path.sep).join("/");
  if (rel === "" || rel.startsWith("../") || rel === ".." || path.isAbsolute(rel)) {
    fail(403, `${requested} is outside the project`);
  }
  if (isHiddenPath(rel)) {
    fail(403, `${requested} is a hidden path`);
  }
  return {abs, rel};
};

/** Refuses a resolved path outside the project, or (through an in-project link: "docs/x -> ../.env") a hidden one. */
const checkReal = (requested: string, real: string, realRoot: string): void => {
  if (real !== realRoot && !real.startsWith(`${realRoot}${path.sep}`)) {
    fail(403, `${requested} is a link that leads outside the project`);
  }
  if (isHiddenPath(path.relative(realRoot, real).split(path.sep).join("/"))) {
    fail(403, `${requested} is a link to a hidden path`);
  }
};

/** A request path inside the project, or 403: no `..` escape, no hidden names, no symlink out or to a hidden path. */
export const resolveAllowed = async (requested: string): Promise<AllowedPath> => {
  const {abs, rel} = relOf(requested);
  const [real, realRoot] = await Promise.all([realOrMissing(abs, requested), realpath(ROOT)]);
  if (real === realRoot) {
    fail(403, `${requested} is the project folder itself`);
  }
  checkReal(requested, real, realRoot);
  return {abs, real, rel};
};

/** A file to create, under the same rules; its folder must exist. Callers write with flag "wx", never over a file. */
export const resolveNew = async (requested: string): Promise<AllowedPath> => {
  const {abs, rel} = relOf(requested);
  const [parent, realRoot] = await Promise.all([realOrMissing(path.dirname(abs), path.posix.dirname(rel)), realpath(ROOT)]);
  checkReal(requested, parent, realRoot);
  return {abs, real: path.join(parent, path.basename(abs)), rel};
};
