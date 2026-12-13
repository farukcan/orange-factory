import {createHash} from "node:crypto";
import {createServer} from "node:net";

/** Each project gets a stable port derived from its path, so its panel URL stays the same across runs. */

const BASE = 4300;
const RANGE = 700;
const TRIES = 50;

export const preferredPort = (projectRoot: string): number =>
  BASE + (createHash("sha256").update(projectRoot).digest().readUInt32BE(0) % RANGE);

const isFree = (host: string, port: number): Promise<boolean> => new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once("error", (error: NodeJS.ErrnoException) => (error.code === "EADDRINUSE" ? resolve(false) : reject(error)));
  probe.once("listening", () => probe.close(() => resolve(true)));
  probe.listen(port, host);
});

/**
 * The preferred port, or the next free one after it (wrapping inside the range).
 * shortcut: probe-then-listen can race another process grabbing the port; fine for a local panel.
 */
export const findPort = async (host: string, projectRoot: string): Promise<number> => {
  const first = preferredPort(projectRoot);
  for (let step = 0; step < TRIES; step += 1) {
    const port = BASE + ((first - BASE + step) % RANGE);
    if (await isFree(host, port)) {
      return port;
    }
  }
  throw new Error(`no free port in ${BASE}-${BASE + RANGE - 1} after ${TRIES} tries starting at ${first}`);
};
