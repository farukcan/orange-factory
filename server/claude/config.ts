import {existsSync, readdirSync, statSync} from "node:fs";
import os from "node:os";
import path from "node:path";

/**
 * Claude Code config dirs on this machine, one per account. Plain `claude` keeps its settings and
 * transcripts in ~/.claude (its login state in ~/.claude.json, beside it); another account runs as
 * `CLAUDE_CONFIG_DIR=~/.claude-<name> claude` and keeps its .claude.json inside that dir. A config
 * dir is named as the user types it: "~/.claude", "~/.claude-secondary".
 */

export const DEFAULT_CONFIG_DIR = "~/.claude";

const isDir = (file: string): boolean => existsSync(file) && statSync(file).isDirectory();

/** Absolute path of a config dir name ("~/.claude-secondary" → /Users/<you>/.claude-secondary). */
export const configDirPath = (configDir: string): string => path.join(os.homedir(), configDir.replace(/^~\//, ""));

/**
 * ~/.claude, then every ~/.claude-* dir holding a .claude.json (an account's own state), so other
 * tools' ~/.claude-* folders are not taken for accounts.
 */
export const claudeConfigDirs = (): string[] => {
  const others = readdirSync(os.homedir())
    .filter((name) => name.startsWith(".claude-") && existsSync(path.join(os.homedir(), name, ".claude.json")))
    .sort()
    .map((name) => `~/${name}`);
  return [...(isDir(configDirPath(DEFAULT_CONFIG_DIR)) ? [DEFAULT_CONFIG_DIR] : []), ...others];
};

/** Where an account keeps this project's transcripts: every non-alphanumeric cwd char becomes "-". */
export const transcriptsDir = (configDir: string, projectRoot: string): string =>
  path.join(configDirPath(configDir), "projects", projectRoot.replace(/[^a-zA-Z0-9]/g, "-"));

/** The config dir a transcript lives in: <configDir>/projects/<project>/<sessionId>.jsonl. */
export const configDirOf = (transcriptPath: string): string =>
  `~/${path.basename(path.dirname(path.dirname(path.dirname(transcriptPath))))}`;

const CLAUDE_MISSING = "`claude` was not found on the panel's PATH. Install Claude Code (https://docs.claude.com/en/docs/claude-code), "
  + "check that `claude --version` works in a terminal, then restart the panel from that terminal.";

/** Why a `claude` spawn in `cwd` failed. A missing `cwd` is ENOENT too, and keeps Node's own message. */
export const claudeSpawnError = (error: NodeJS.ErrnoException, cwd: string): string =>
  (error.code === "ENOENT" && existsSync(cwd) ? CLAUDE_MISSING : error.message);

/**
 * Environment for a `claude` process on an account. The default account must not be named:
 * CLAUDE_CONFIG_DIR=~/.claude would look for its login state inside ~/.claude, not in ~/.claude.json.
 */
export const claudeEnv = (configDir: string, base: NodeJS.ProcessEnv): NodeJS.ProcessEnv => {
  const rest = Object.fromEntries(Object.entries(base).filter(([key]) => key !== "CLAUDE_CONFIG_DIR"));
  return configDir === DEFAULT_CONFIG_DIR ? rest : {...rest, CLAUDE_CONFIG_DIR: configDirPath(configDir)};
};
