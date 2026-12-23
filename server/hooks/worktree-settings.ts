import path from "node:path";
import {inboxDir} from "./inbox.mjs";
import type {Settings} from "./settings.js";

/**
 * The `--settings` of a worktree session (MD-011, MD-012): the Edit guard, the inbox hook and the
 * Bash sandbox. Given on the command line because a settings file inside the worktree would be
 * committed with the work. Hooks run from the panel's own package and read the main folder's inbox;
 * panel-wait is left out, it does nothing in a headless session.
 */

export type WorktreeFolders = {
  main: string;
  worktree: string;
  /** Card class folders, relative to the main folder. */
  cards: string[];
  /** The main folder's .git. */
  gitDir: string;
  /** The branch the worktree was opened from. */
  base: string | null;
  /** The main folder's .claude/settings.json. */
  project: Settings;
};

type Network = {allowLocalBinding?: unknown; allowMachLookup?: unknown};

const FILE_EVENTS = "com.apple.FSEvents";

// Claude Code ignores a repository's sandbox grants while allowUnsandboxedCommands is false, so the two a trial panel
// needs (local ports, macOS file events) are passed on here, and no others (HD-013).
const projectNetwork = ({sandbox}: Settings): Network => {
  const network = (sandbox as {network?: Network} | undefined)?.network;
  const services = network?.allowMachLookup;
  return {
    ...(network?.allowLocalBinding === true ? {allowLocalBinding: true} : {}),
    ...(Array.isArray(services) && services.includes(FILE_EVENTS) ? {allowMachLookup: [FILE_EVENTS]} : {}),
  };
};

const quoted = (value: string): string => `'${value.replaceAll("'", "'\\''")}'`;

const script = (name: string): string => `${quoted(process.execPath)} ${quoted(path.join(import.meta.dirname, name))}`;

// A worktree commit needs the shared .git writable; without these a `git -C <main> checkout` or commit would
// go through. packed-refs stays writable: git rewrites it for ordinary work on the worktree's own branch.
const mainGitFiles = ({gitDir, base}: WorktreeFolders): string[] =>
  ["HEAD", "index", ...(base === null ? [] : [`refs/heads/${base}`])]
    .flatMap((name) => [path.join(gitDir, name), path.join(gitDir, `${name}.lock`)]);

export const worktreeSettings = (folders: WorktreeFolders): Settings & {sandbox: object} => {
  const {main, worktree, cards} = folders;
  const guard = `${script("edit-guard.mjs")} ${[main, worktree, ...cards].map(quoted).join(" ")} || exit 2`;
  // Node starts only while some message is queued, as in the installed hook (install.ts GATE).
  const inbox = `set -- ${quoted(inboxDir(main))}/*.json; [ -e "$1" ] || exit 0; CLAUDE_PROJECT_DIR=${quoted(main)} ${script("panel-inbox.mjs")}`;
  return {
    hooks: {
      PreToolUse: [{matcher: "Edit|Write|NotebookEdit", hooks: [{type: "command", command: guard}]}],
      PostToolUse: [{matcher: "*", hooks: [{type: "command", command: inbox}]}],
      Stop: [{hooks: [{type: "command", command: inbox}]}],
    },
    sandbox: {
      enabled: true,
      failIfUnavailable: true,
      autoAllowBashIfSandboxed: true,
      allowUnsandboxedCommands: false,
      filesystem: {
        // ~/.npm and the registry: what `npx orange-factory card new` needs.
        allowWrite: [...cards.map((dir) => path.join(main, dir)), "~/.npm"],
        denyWrite: mainGitFiles(folders),
      },
      network: {allowedDomains: ["registry.npmjs.org"], ...projectNetwork(folders.project)},
    },
  };
};
