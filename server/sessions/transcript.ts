import {randomUUID} from "node:crypto";
import {copyFile, cp, mkdir, readdir, rename} from "node:fs/promises";
import path from "node:path";
import {claudeConfigDirs, transcriptsDir} from "../claude/config.js";
import {ROOT} from "../config.js";
import {statOrNull} from "../fs-utils.js";
import {subagentCopyIds} from "./subagent-copy.js";

/**
 * Where a session's transcript is. Every Claude account (config dir) keeps its own transcripts, so
 * a session is looked for in each. A transcript copied to another account to resume it there is in
 * both; the one written last is the live one.
 */

export type FoundTranscript = {configDir: string; path: string; mtimeMs: number};

export const transcriptPathIn = (configDir: string, sessionId: string): string =>
  path.join(transcriptsDir(configDir, ROOT), `${sessionId}.jsonl`);

export const findTranscript = async (sessionId: string): Promise<FoundTranscript | null> => {
  const found = await Promise.all(claudeConfigDirs().map(async (configDir): Promise<FoundTranscript | null> => {
    const file = transcriptPathIn(configDir, sessionId);
    const info = await statOrNull(file);
    return info === null ? null : {configDir, path: file, mtimeMs: info.mtimeMs};
  }));
  const newest = found.filter((item): item is FoundTranscript => item !== null).sort((a, b) => b.mtimeMs - a.mtimeMs);
  return newest[0] ?? null;
};

/**
 * Every transcript of this project, one per session (the newest copy), across all accounts. A
 * subagent copied for a context probe (subagent-copy.ts) is not a session and is left out.
 */
export const allTranscripts = async (): Promise<FoundTranscript[]> => {
  const ids = new Set<string>();
  const copies = await subagentCopyIds();
  for (const configDir of claudeConfigDirs()) {
    const dir = transcriptsDir(configDir, ROOT);
    // An account that never ran in this project has no folder for it.
    if (await statOrNull(dir) !== null) {
      (await readdir(dir)).filter((name) => name.endsWith(".jsonl")).map((name) => name.replace(/\.jsonl$/, ""))
        .filter((id) => !copies.has(id)).forEach((id) => ids.add(id));
    }
  }
  const found = await Promise.all([...ids].map(findTranscript));
  return found.filter((item): item is FoundTranscript => item !== null);
};

/**
 * Copies a closed session to another account so `claude --resume` finds it there: its transcript
 * and the folder beside it (subagent transcripts, large tool results it points to). The source
 * copy stays. A stale copy already in the target (from an earlier move) is kept aside as
 * <id>.jsonl.replaced-<time>, never overwritten; the new one is renamed into place whole.
 */
export const copyTranscript = async (sessionId: string, from: string, toConfigDir: string): Promise<void> => {
  const target = transcriptPathIn(toConfigDir, sessionId);
  await mkdir(path.dirname(target), {recursive: true});
  if (await statOrNull(target) !== null) {
    await rename(target, `${target}.replaced-${Date.now()}`);
  }
  const folder = from.replace(/\.jsonl$/, "");
  if (await statOrNull(folder) !== null) {
    await cp(folder, target.replace(/\.jsonl$/, ""), {recursive: true, force: true});
  }
  const temp = path.join(path.dirname(target), `.${sessionId}.${randomUUID()}.tmp`);
  await copyFile(from, temp);
  await rename(temp, target);
};
