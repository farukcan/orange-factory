import {readFileSync} from "node:fs";
import {mkdir, writeFile} from "node:fs/promises";
import path from "node:path";

/** Fixed locations: the project is the folder the CLI started in; the package ships the built web UI. */

export const HOST = "127.0.0.1";
export const ROOT = process.cwd();
export const STATE_DIR = path.join(ROOT, ".orange-factory");
export const CACHE_DIR = path.join(STATE_DIR, "cache");
// dist/server → dist/web
export const WEB_DIST = path.resolve(import.meta.dirname, "..", "web");
// The package folder: this file runs from dist/server/ when built, from server/ under vitest.
const PACKAGE_DIR = path.resolve(import.meta.dirname, path.basename(path.dirname(import.meta.dirname)) === "dist" ? "../.." : "..");
// Card classes and skills a project gets copies of (docs/spec.md §5, §6).
export const TEMPLATES_DIR = path.join(PACKAGE_DIR, "templates");
export const VERSION = (JSON.parse(readFileSync(path.join(PACKAGE_DIR, "package.json"), "utf8")) as {version: string}).version;
// The script that pins the version, so what runs without asking is a known one (HD-002). Committed with the project.
export const CLI_SCRIPT = ".orange-factory/cli.mjs";
// The command templates write for agents (`{{cli}}`): the same in every version.
export const CLI = `node ${CLI_SCRIPT}`;

/** Creates the cache folder with a `*` .gitignore inside, so the project never commits it. */
export const ensureCacheDir = async (): Promise<string> => {
  await mkdir(CACHE_DIR, {recursive: true});
  await writeFile(path.join(CACHE_DIR, ".gitignore"), "*\n", {flag: "wx"}).catch((error: NodeJS.ErrnoException) =>
    (error.code === "EEXIST" ? undefined : Promise.reject(error)));
  return CACHE_DIR;
};

// A transcript written to within this window belongs to a session that is still working.
export const ACTIVE_WINDOW_MS = 120_000;
// How often live views poll a transcript for new lines.
export const TAIL_POLL_MS = 1000;
// First timeline batch of a session: its newest events; the page says how many older ones it left out.
export const INITIAL_EVENTS = 400;
// The MCP server panel sessions ask for permissions through (dist/server/permission-bridge.js).
export const PERMISSION_BRIDGE = path.join(import.meta.dirname, "permission-bridge.js");
