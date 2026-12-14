import {readFile} from "node:fs/promises";
import path from "node:path";
import {z} from "zod";
import type {SubagentStatus, SubagentSummary} from "../../shared/sessions.js";
import {ACTIVE_WINDOW_MS} from "../config.js";
import {statOrNull} from "../fs-utils.js";
import {contextTokens, lastSubagentReply} from "./last-reply.js";

/**
 * One subagent's row in the status line, read from its `.meta.json` (type, description, the Agent
 * call that started it and, once it ends, `finished`) and its transcript (times, last reply).
 */

export const META_SUFFIX = ".meta.json";

const metaSchema = z.object({
  agentType: z.string(),
  description: z.string(),
  toolUseId: z.string().nullish(),
  finished: z.boolean().optional(),
  stoppedByUser: z.boolean().optional(),
});

type Meta = z.infer<typeof metaSchema>;

export const readMeta = async (file: string): Promise<Meta> => {
  const text = await readFile(file, "utf8");
  try {
    return metaSchema.parse(JSON.parse(text));
  } catch (error) {
    throw new Error(`unreadable subagent meta ${file}: ${(error as Error).message}; content: ${text.slice(0, 300)}`);
  }
};

/**
 * Unfinished and silent is only known to be over when its panel process ended: a terminal
 * session's quiet transcript is normal while a background subagent or a long call runs.
 */
const statusOf = (meta: Meta, lastActivityMs: number, parentEnded: boolean): SubagentStatus => {
  if (meta.stoppedByUser === true) {
    return "stopped";
  }
  if (meta.finished === true) {
    return "finished";
  }
  if (Date.now() - lastActivityMs < ACTIVE_WINDOW_MS) {
    return "running";
  }
  return parentEnded ? "stopped" : "quiet";
};

/** The subagent whose meta is `dir/metaName`. `parentEnded`: the session's panel process has exited. */
export const summaryOf = async (dir: string, metaName: string, parentEnded: boolean): Promise<SubagentSummary> => {
  const agentId = metaName.slice("agent-".length, -META_SUFFIX.length);
  const metaFile = path.join(dir, metaName);
  const meta = await readMeta(metaFile);
  // The transcript is created as the subagent starts and appended to (the meta is rewritten when
  // it ends), so its birth and change times span the run. A copy made to move a session to
  // another account is born anew. Before its first line only the meta exists.
  const transcript = path.join(dir, `agent-${agentId}.jsonl`);
  const transcriptTimes = await statOrNull(transcript);
  const times = transcriptTimes ?? await statOrNull(metaFile);
  if (times === null) {
    throw new Error(`subagent meta ${metaFile} vanished while being read`);
  }
  // The model it really ran on is its last reply's: the meta's may be missing or the one asked for.
  const reply = transcriptTimes === null ? null : await lastSubagentReply(transcript);
  return {
    agentId, agentType: meta.agentType, description: meta.description, toolUseId: meta.toolUseId ?? null,
    status: statusOf(meta, times.mtimeMs, parentEnded),
    startedAt: times.birthtime.toISOString(), lastActivityAt: times.mtime.toISOString(),
    model: reply?.message.model ?? null, contextTokens: reply === null ? null : contextTokens(reply),
  };
};
