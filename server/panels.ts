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

/** What a port said: our panel; nothing of ours (refused, not JSON, another project); or why that could not be found out. */
type Probe = "panel" | "none" | {blocked: string};

/** A sandbox forbids the connection, or something listens but does not answer: a panel may be there. */
const blockedBy = (error: unknown): string | null => {
  const {name, cause} = error as {name?: string; cause?: {code?: string}};
  return name === "TimeoutError" ? `no answer in ${PROBE_TIMEOUT_MS} ms` : ["EPERM", "EACCES"].find((code) => code === cause?.code) ?? null;
};

// A failure is an expected state here, so it is returned, not logged.
const probe = async (entry: PanelEntry, fetcher: typeof fetch): Promise<Probe> => {
  try {
    const response = await fetcher(`http://${HOST}:${entry.port}/api/project`, {redirect: "error", signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)});
    const body = (await response.json()) as {root?: unknown} | null;
    return response.ok && body?.root === entry.root ? "panel" : "none";
  } catch (error) {
    const blocked = blockedBy(error);
    return blocked === null ? "none" : {blocked};
  }
};

/** The other projects' panels that answer right now, by name; a project with several is listed once, at its lowest port. */
export const runningPanels = async (dir: string, ownRoot: string, fetcher: typeof fetch): Promise<RunningPanel[]> => {
  const others = (await readEntries(dir)).filter((entry) => entry.root !== ownRoot);
  const alive = await Promise.all(others.map(async (entry) => await probe(entry, fetcher) === "panel"));
  return others.filter((_, index) => alive[index])
    .sort((a, b) => a.name.localeCompare(b.name) || a.root.localeCompare(b.root) || a.port - b.port)
    .filter((panel, index, sorted) => panel.root !== sorted[index - 1]?.root);
};

/** This project's own panels: those that answer, and for each that could not be asked, why. */
export const ownPanels = async (dir: string, ownRoot: string, fetcher: typeof fetch): Promise<{open: PanelEntry[]; unreachable: string[]}> => {
  // One per port: files written before their names had the port in them are still there.
  const own = (await readEntries(dir)).filter((entry) => entry.root === ownRoot).sort((a, b) => a.port - b.port)
    .filter((entry, index, sorted) => entry.port !== sorted[index - 1]?.port);
  const probes = await Promise.all(own.map((entry) => probe(entry, fetcher)));
  return {
    open: own.filter((_, index) => probes[index] === "panel"),
    unreachable: probes.flatMap((found, index) => (typeof found === "object" ? [`port ${own[index].port}: ${found.blocked}`] : [])),
  };
};
