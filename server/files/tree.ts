import {execFile} from "node:child_process";
import {lstat, readdir} from "node:fs/promises";
import path from "node:path";
import {promisify} from "node:util";
import type {FileEntry, FileTree} from "../../shared/files.js";
import {ROOT} from "../config.js";
import {kindByName} from "./kind.js";
import {isHiddenName, isHiddenPath} from "./paths.js";

/**
 * Files of the project. In a git work tree git lists them (tracked + untracked, gitignore
 * applied); a folder without git is walked breadth-first. Symbolic links are skipped and both
 * paths are capped, so no project can make the panel list forever. `keep` picks the files before
 * the cap counts them: the cards' listing (only .md and schema.yaml) is not cut by the panel's.
 */

const run = promisify(execFile);
const ENTRY_LIMIT = 5000;
const NODE_LIMIT = 50_000;
const GIT_MAX_BUFFER = 64 * 1024 * 1024;

const lstatOrNull = (target: string) => lstat(target).catch((error: NodeJS.ErrnoException) =>
  (error.code === "ENOENT" ? null : Promise.reject(error)));

/** False when the folder is not in a git work tree or git is not installed; any other git failure throws. */
const isGitWorkTree = async (): Promise<boolean> => {
  try {
    return (await run("git", ["rev-parse", "--is-inside-work-tree"], {cwd: ROOT, env: {...process.env, LC_ALL: "C"}})).stdout.trim() === "true";
  } catch (error) {
    // execFile puts the exit status in `code` (a number), a spawn failure's errno name there too.
    // Exit 128 is any fatal git error (e.g. dubious ownership): only "not a git repository" means non-git.
    const {code, stderr} = error as {code: unknown; stderr: unknown};
    if (code === "ENOENT" || (code === 128 && String(stderr).includes("not a git repository"))) {
      return false;
    }
    throw error;
  }
};

const entryOf = async (rel: string): Promise<FileEntry | null> => {
  const info = await lstatOrNull(path.join(ROOT, rel));
  return info !== null && info.isFile() ? {path: rel, kind: kindByName(rel), bytes: info.size, modifiedAt: info.mtime.toISOString()} : null;
};

type Keep = (rel: string) => boolean;

const gitTree = async (keep: Keep): Promise<FileTree> => {
  const {stdout} = await run("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {cwd: ROOT, maxBuffer: GIT_MAX_BUFFER});
  const paths = [...new Set(stdout.split("\0").filter((rel) => rel !== "" && !isHiddenPath(rel) && keep(rel)))].sort();
  const entries = (await Promise.all(paths.slice(0, ENTRY_LIMIT).map(entryOf))).filter((entry) => entry !== null);
  return {entries, truncated: paths.length > ENTRY_LIMIT};
};

const walkTree = async (keep: Keep): Promise<FileTree> => {
  const entries: FileEntry[] = [];
  const queue = (await readdir(ROOT)).filter((name) => !isHiddenName(name)).sort();
  for (let index = 0; index < queue.length; index += 1) {
    if (index >= NODE_LIMIT || entries.length >= ENTRY_LIMIT) {
      return {entries, truncated: true};
    }
    const rel = queue[index];
    const info = await lstatOrNull(path.join(ROOT, rel));
    if (info === null || info.isSymbolicLink() || isHiddenPath(rel)) {
      continue;
    }
    if (info.isDirectory()) {
      const names = (await readdir(path.join(ROOT, rel))).filter((name) => !isHiddenName(name)).sort();
      queue.push(...names.map((name) => `${rel}/${name}`));
    } else if (info.isFile() && keep(rel)) {
      entries.push({path: rel, kind: kindByName(rel), bytes: info.size, modifiedAt: info.mtime.toISOString()});
    }
  }
  return {entries, truncated: false};
};

export const listFiles = async (keep: Keep): Promise<FileTree> => ((await isGitWorkTree()) ? gitTree(keep) : walkTree(keep));

export const listTree = (): Promise<FileTree> => listFiles(() => true);
