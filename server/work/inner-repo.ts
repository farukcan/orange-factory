import path from "node:path";
import {statOrNull} from "../fs-utils.js";
import {repoAt} from "../git/repo.js";
import {readRun} from "../git/runs.js";
import {fail} from "../http.js";

// About 100 bytes a file: half a million files.
const INDEX_LIMIT = 64 * 1024 * 1024;
const GITLINK = "160000 ";

/**
 * Refuses a git repository inside the worktree (`git clone`, `git init`): a commit holds only a pointer to it, so
 * neither the base nor a hidden ref would have its files. A submodule's are its own project's. Call it with everything staged.
 */
export const requireNoInnerRepo = async (folder: string): Promise<void> => {
  const git = repoAt(folder);
  const links = (await git.read({...readRun(["ls-files", "--stage", "-z"]), limit: INDEX_LIMIT})).stdout.split("\0")
    .filter((entry) => entry.startsWith(GITLINK)).map((entry) => entry.slice(entry.indexOf("\t") + 1));
  if (links.length === 0) {
    return;
  }
  const submodules = (await git.read({...readRun(["config", "-z", "-f", ".gitmodules", "--get-regexp", "\\.path$"]), okCodes: [0, 1]})).stdout.split("\0")
    .map((entry) => entry.slice(entry.indexOf("\n") + 1));
  const present = await Promise.all(links.map(async (link) => !submodules.includes(link) && await statOrNull(path.join(folder, link, ".git")) !== null));
  const inner = links.filter((_, i) => present[i]);
  if (inner.length > 0) {
    fail(409, `${inner.join(", ")} in ${folder} is a git repository of its own: its files would be in no commit of this project; move it out of the worktree first`);
  }
};
