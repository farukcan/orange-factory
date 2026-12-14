import {readdir} from "node:fs/promises";
import path from "node:path";
import type {SubagentSummary} from "../../shared/sessions.js";
import {statOrNull} from "../fs-utils.js";
import {fail} from "../http.js";
import {META_SUFFIX, summaryOf} from "./subagent-summary.js";

/**
 * A session's subagents. Claude Code writes each one's transcript beside the session's, as
 * `<sessionId>/subagents/agent-<agentId>.jsonl`, with a `.meta.json` naming its type, its
 * description, the Agent call that started it and, once it ends, `finished`.
 */

const AGENT_ID = /^[a-z0-9]{8,40}$/;

const subagentsDir = (transcriptPath: string): string => path.join(transcriptPath.replace(/\.jsonl$/, ""), "subagents");

/**
 * The transcript of a subagent the session really started: 404 when it has no meta. The id is
 * checked first so it cannot point outside the folder.
 */
export const requireSubagent = async (transcriptPath: string, agentId: string): Promise<string> => {
  if (!AGENT_ID.test(agentId)) {
    fail(400, `not a subagent id: ${agentId}`);
  }
  const file = path.join(subagentsDir(transcriptPath), `agent-${agentId}.jsonl`);
  if (await statOrNull(file.replace(/\.jsonl$/, META_SUFFIX)) === null) {
    fail(404, `session transcript ${transcriptPath} has no subagent ${agentId}`);
  }
  return file;
};

/** Running subagents first, then the newest. `parentEnded`: the session's panel process has exited. */
export const listSubagents = async (transcriptPath: string, parentEnded: boolean): Promise<SubagentSummary[]> => {
  const dir = subagentsDir(transcriptPath);
  if (await statOrNull(dir) === null) {
    return [];
  }
  const names = (await readdir(dir)).filter((name) => name.startsWith("agent-") && name.endsWith(META_SUFFIX));
  const summaries = await Promise.all(names.map((name) => summaryOf(dir, name, parentEnded)));
  const live = (summary: SubagentSummary): number => (summary.status === "running" ? 0 : 1);
  return summaries.sort((a, b) => live(a) - live(b) || b.startedAt.localeCompare(a.startedAt));
};
