import {mkdir, writeFile} from "node:fs/promises";
import path from "node:path";

/** Fixed locations: the project is the folder the CLI started in; the package ships the built web UI. */

export const HOST = "127.0.0.1";
export const ROOT = process.cwd();
export const STATE_DIR = path.join(ROOT, ".orange-factory");
export const CACHE_DIR = path.join(STATE_DIR, "cache");
// dist/server → dist/web
export const WEB_DIST = path.resolve(import.meta.dirname, "..", "web");

/** Creates the cache folder with a `*` .gitignore inside, so the project never commits it. */
export const ensureCacheDir = async (): Promise<string> => {
  await mkdir(CACHE_DIR, {recursive: true});
  await writeFile(path.join(CACHE_DIR, ".gitignore"), "*\n", {flag: "wx"}).catch((error: NodeJS.ErrnoException) =>
    (error.code === "EEXIST" ? undefined : Promise.reject(error)));
  return CACHE_DIR;
};
