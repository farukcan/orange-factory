import {realpath} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {claudeConfigDirs} from "../claude/config.js";
import {ROOT} from "../config.js";
import {fail} from "../http.js";

/**
 * The whole project is browsable and editable, except secrets, dependency folders, git internals
 * and the panel's own cache, whatever path a request names. Outside it, only the user-level agents and
 * skills of each Claude account (docs/spec.md §6), named "~/.claude/agents/x.md". Past 100 lines on purpose:
 * every rule of what the panel may open stays in this one file.
 */

const HIDDEN_NAMES: ReadonlySet<string> = new Set([".ds_store", "node_modules", ".venv", "__pycache__", ".git"]);
// Files that usually hold a secret: env files, package registry and login tokens, keys and certificates.
const SECRET_FILE = /^(\.env(\..+)?|\.npmrc|\.netrc|id_(rsa|dsa|ecdsa|ed25519)(\.pub)?|.+\.(pem|key|p12|pfx))$/is;
const CACHE_REL = ".orange-factory/cache";

// Lowercased: APFS matches names case-insensitively, so ".GIT" opens ".git".
export const isHiddenName = (name: string): boolean => HIDDEN_NAMES.has(name.toLowerCase()) || SECRET_FILE.test(name);

/** A project-relative path (forward slashes) that must never be listed or opened. */
export const isHiddenPath = (rel: string): boolean => {
  const lower = rel.toLowerCase();
  return rel.split("/").some(isHiddenName) || lower === CACHE_REL || lower.startsWith(`${CACHE_REL}/`);
};

/** `real` is the resolved file: writes go there, never through a link swapped in after the check. */
export type AllowedPath = {abs: string; real: string; rel: string};

const realOrMissing = (target: string, requested: string): Promise<string> =>
  realpath(target).catch((error: NodeJS.ErrnoException) =>
    (error.code === "ENOENT" || error.code === "ENOTDIR" ? fail(404, `${requested} does not exist`) : Promise.reject(error)));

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

export const USER_PREFIX = "~/";
const USER_FOLDERS = ["agents", "skills"];

type UserRoot = {abs: string; real: string};

/** <config dir>/agents and /skills of every account that has them, as named and resolved. */
const userRoots = async (): Promise<UserRoot[]> => {
  const roots = claudeConfigDirs().flatMap((dir) => USER_FOLDERS.map((folder) => path.join(os.homedir(), dir.slice(USER_PREFIX.length), folder)));
  const reals = await Promise.all(roots.map((root) => realpath(root).catch((error: NodeJS.ErrnoException) =>
    (error.code === "ENOENT" ? null : Promise.reject(error)))));
  return roots.flatMap((abs, i) => (reals[i] === null ? [] : [{abs, real: reals[i]}]));
};

type UserPath = {abs: string; rel: string; roots: UserRoot[]};

// shortcut: a project folder literally named "~" is shadowed by user paths; rename it if a project ever has one.
/** A "~/" path inside a user root (not the root itself), without hidden names. */
const userPathOf = async (requested: string): Promise<UserPath> => {
  const roots = await userRoots();
  const abs = path.join(os.homedir(), requested.slice(USER_PREFIX.length));
  const root = roots.find((candidate) => abs.startsWith(`${candidate.abs}${path.sep}`));
  if (root === undefined) {
    return fail(403, `${requested} is not in a Claude account's agents or skills folder`);
  }
  if (path.relative(root.abs, abs).split(path.sep).some(isHiddenName)) {
    fail(403, `${requested} is a hidden path`);
  }
  return {abs, rel: `${USER_PREFIX}${path.relative(os.homedir(), abs).split(path.sep).join("/")}`, roots};
};

/** The resolved path must stay in a user root too: links between accounts' folders are fine, others are not. */
const checkUserReal = (requested: string, real: string, roots: UserRoot[]): void => {
  const root = roots.find((candidate) => real === candidate.real || real.startsWith(`${candidate.real}${path.sep}`));
  if (root === undefined || path.relative(root.real, real).split(path.sep).some(isHiddenName)) {
    fail(403, `${requested} is a link that leads outside the Claude accounts' agents and skills folders`);
  }
};

/** A request path inside the project, or 403: no `..` escape, no hidden names, no symlink out or to a hidden path. */
export const resolveAllowed = async (requested: string): Promise<AllowedPath> => {
  if (requested.startsWith(USER_PREFIX)) {
    const {abs, rel, roots} = await userPathOf(requested);
    const real = await realOrMissing(abs, requested);
    checkUserReal(requested, real, roots);
    return {abs, real, rel};
  }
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
  if (requested.startsWith(USER_PREFIX)) {
    const {abs, rel, roots} = await userPathOf(requested);
    const parent = await realOrMissing(path.dirname(abs), requested);
    checkUserReal(requested, parent, roots);
    return {abs, real: path.join(parent, path.basename(abs)), rel};
  }
  const {abs, rel} = relOf(requested);
  const [parent, realRoot] = await Promise.all([realOrMissing(path.dirname(abs), path.posix.dirname(rel)), realpath(ROOT)]);
  checkReal(requested, parent, realRoot);
  return {abs, real: path.join(parent, path.basename(abs)), rel};
};
