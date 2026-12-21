import {mkdir, readdir, readFile, rename, writeFile} from "node:fs/promises";
import path from "node:path";
import {z} from "zod";
import type {RunningPanel} from "../shared/api.js";
import {HOST} from "./config.js";
import {projectKey, STATE_HOME} from "./work/paths.js";

/**
 * Which panels run on this machine: each writes its own file (no lock, no overwriting each other). An
 * entry only says where a panel once listened; it counts as running when that port answers with its root.
 */

export const PANELS_DIR = path.join(STATE_HOME, "panels");
const PROBE_TIMEOUT_MS = 1000;

const panelEntry = z.object({name: z.string().min(1), root: z.string().min(1), port: z.number().int().min(1).max(65535)});
export type PanelEntry = z.infer<typeof panelEntry>;

// By port too: closing one of a project's two panels must not hide the other.
export const panelFile = (dir: string, root: string, port: number): string => path.join(dir, `${projectKey(root)}-${port}.json`);

export const registerPanel = async (dir: string, entry: PanelEntry): Promise<void> => {
  const file = panelFile(dir, entry.root, entry.port);
  await mkdir(dir, {recursive: true});
  // Renamed into place, so another panel never reads half a file.
  await writeFile(`${file}.${process.pid}.tmp`, JSON.stringify(entry));
  await rename(`${file}.${process.pid}.tmp`, file);
};

/** A file that cannot be read or is not an entry is reported and left out: it must not hide the others. */
const readEntry = async (file: string): Promise<PanelEntry | null> => {
  try {
    return panelEntry.parse(JSON.parse(await readFile(file, "utf8")));
  } catch (error) {
    console.warn("orange-factory: unreadable panel entry skipped", {file, error: (error as Error).message});
    return null;
  }
};

const readEntries = async (dir: string): Promise<PanelEntry[]> => {
  const names = await readdir(dir).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  });
  const entries = await Promise.all(names.filter((name) => name.endsWith(".json")).map((name) => readEntry(path.join(dir, name))));
  return entries.filter((entry) => entry !== null);
};

// Any failure (refused, timed out, not JSON) means no panel of ours is there: an expected state, so not logged.
const answers = async (entry: PanelEntry, fetcher: typeof fetch): Promise<boolean> => {
  try {
    const response = await fetcher(`http://${HOST}:${entry.port}/api/project`, {redirect: "error", signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)});
    const body = (await response.json()) as {root?: unknown} | null;
    return response.ok && body?.root === entry.root;
  } catch {
    return false;
  }
};

/** The other projects' panels that answer right now, by name; a project with several is listed once, at its lowest port. */
export const runningPanels = async (dir: string, ownRoot: string, fetcher: typeof fetch): Promise<RunningPanel[]> => {
  const others = (await readEntries(dir)).filter((entry) => entry.root !== ownRoot);
  const alive = await Promise.all(others.map((entry) => answers(entry, fetcher)));
  return others.filter((_, index) => alive[index])
    .sort((a, b) => a.name.localeCompare(b.name) || a.root.localeCompare(b.root) || a.port - b.port)
    .filter((panel, index, sorted) => panel.root !== sorted[index - 1]?.root);
};
