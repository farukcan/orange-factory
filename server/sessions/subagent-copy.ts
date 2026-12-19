import {randomUUID} from "node:crypto";
import {mkdir, readdir, readFile, rm, writeFile} from "node:fs/promises";
import path from "node:path";
import {z} from "zod";
import {transcriptsDir} from "../claude/config.js";
import {CACHE_DIR} from "../config.js";
import {readLinesFrom} from "../transcripts/read.js";
import {parseOrThrow} from "./last-reply.js";

/**
 * A subagent's transcript copied as a session of its own for a context probe to resume: `claude
 * --resume <id>` looks only in the account's folder for the working folder, and only at a session's own
 * (non-sidechain) lines. Each copy is noted first in a ledger on disk, one file per copy holding
 * its path, so the session list skips it while it exists, and a panel stopped mid-probe removes it
 * on its next start.
 */

const LEDGER_DIR = path.join(CACHE_DIR, "probe-copies");
const COPY_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const lineSchema = z.record(z.string(), z.unknown());

const ledgerIds = async (): Promise<string[]> =>
  readdir(LEDGER_DIR).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? [] : Promise.reject(error)));

/** Ids of the copies on disk now: never listed as sessions. */
export const subagentCopyIds = async (): Promise<Set<string>> => new Set(await ledgerIds());

/** Runs `run` with the copy's session id; the copy and its ledger entry are removed afterwards. */
export const withSubagentAsSession = async <T>(subagentFile: string, configDir: string, cwd: string, run: (sessionId: string) => Promise<T>): Promise<T> => {
  const sessionId = randomUUID();
  const target = path.join(transcriptsDir(configDir, cwd), `${sessionId}.jsonl`);
  const entry = path.join(LEDGER_DIR, sessionId);
  // Complete lines only: a running subagent's last line may be half-written.
  const {lines} = await readLinesFrom(subagentFile, 0);
  const rows = lines.map(({text}) => JSON.stringify({...parseOrThrow(lineSchema, text, subagentFile), sessionId, isSidechain: false}));
  await mkdir(LEDGER_DIR, {recursive: true});
  await writeFile(entry, target, {flag: "wx"});
  try {
    await writeFile(target, `${rows.join("\n")}\n`, {flag: "wx"});
    return await run(sessionId);
  } finally {
    await rm(target, {force: true});
    await rm(entry);
  }
};

/**
 * Removes the copies a panel stopped mid-probe left behind, with their ledger entries. An entry
 * whose path is not a transcript named for it is refused: the ledger never deletes anything else.
 */
export const sweepSubagentCopies = async (): Promise<number> => {
  const ids = await ledgerIds();
  for (const id of ids) {
    const entry = path.join(LEDGER_DIR, id);
    const target = await readFile(entry, "utf8");
    if (!COPY_ID.test(id) || path.basename(target) !== `${id}.jsonl` || path.basename(path.dirname(path.dirname(target))) !== "projects") {
      throw new Error(`probe copy ledger entry ${entry} does not name its own transcript copy (${target}): check and remove it by hand`);
    }
    await rm(target, {force: true});
    await rm(entry);
  }
  return ids.length;
};
