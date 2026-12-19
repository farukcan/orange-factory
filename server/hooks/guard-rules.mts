import {lstatSync, realpathSync} from "node:fs";
import path from "node:path";

/**
 * What a worktree session may edit (MD-012): its own worktree except the stale card copies in it,
 * and the main folder's card folders, which every worktree shares. Any other place is left to the
 * session's permission mode. Node built-ins only, like the hook that uses it.
 */

export type GuardFolders = {
  main: string;
  worktree: string;
  /** Card class folders, relative to either root. */
  cards: string[];
};

const MAX_DEPTH = 256;

/** `target` with its nearest existing ancestor resolved, so a link or another letter case cannot hide where it leads. */
export const resolved = (target: string): string => {
  let base = target;
  for (let depth = 0; depth < MAX_DEPTH; depth += 1) {
    try {
      return path.join(realpathSync.native(base), path.relative(base, target));
    } catch (error) {
      const {code} = error as NodeJS.ErrnoException;
      if ((code !== "ENOENT" && code !== "ENOTDIR") || path.dirname(base) === base) {
        throw error;
      }
      // A write through it would create the file wherever it points.
      if (code === "ENOENT" && lstatSync(base, {throwIfNoEntry: false})?.isSymbolicLink() === true) {
        throw new Error(`${base} is a link to a file that does not exist: edit that file by its own path`);
      }
      base = path.dirname(base);
    }
  }
  throw new Error(`${target} is nested deeper than ${MAX_DEPTH} folders`);
};

/** `target` relative to `folder`, or null when it is not inside. */
const inside = (folder: string, target: string): string | null => {
  const rel = path.relative(folder, target);
  return rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel) ? null : rel;
};

/** Why an edit of `target` (absolute) is refused; null lets the permission mode decide. */
export const refusal = (folders: GuardFolders, target: string): string | null => {
  const [main, worktree] = [resolved(folders.main), resolved(folders.worktree)];
  const real = resolved(target);
  const isCard = (root: string): boolean => folders.cards.some((dir) => inside(resolved(path.join(root, dir)), real) !== null);
  const inWorktree = inside(worktree, real);
  if (inWorktree !== null) {
    return isCard(worktree) ? `cards are shared by every worktree and this copy is stale: edit ${path.join(main, inWorktree)} instead` : null;
  }
  const inMain = inside(main, real);
  return inMain === null || isCard(main) ? null
    : `the project's main folder is read-only for this session, except its card folders: edit ${path.join(worktree, inMain)} instead`;
};
