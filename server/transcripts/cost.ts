import {stat} from "node:fs/promises";
import type {ModelUsage} from "../../shared/sessions.js";
import {findLastLine} from "./read.js";

/**
 * A session's cost as Claude Code itself accounts it: the last `cost-state` line of the
 * transcript (API list prices, subagents included). Subscription sessions are not billed per
 * token, so the panel labels it "API equivalent". Null when the transcript has no cost-state.
 */

export type SessionCost = {totalCostUSD: number; models: ModelUsage[]};

type CostStateLine = {
  totalCostUSD: number;
  modelUsage: Record<string, {
    inputTokens: number;
    outputTokens: number;
    cacheReadInputTokens: number;
    cacheCreationInputTokens: number;
    costUSD: number;
  }>;
};

const cache = new Map<string, {key: string; cost: SessionCost | null}>();

const parseCostState = (line: string): SessionCost => {
  const state = JSON.parse(line) as CostStateLine;
  if (typeof state.totalCostUSD !== "number" || typeof state.modelUsage !== "object") {
    throw new Error(`cost-state line without totalCostUSD/modelUsage: ${line.slice(0, 200)}`);
  }
  return {
    totalCostUSD: state.totalCostUSD,
    models: Object.entries(state.modelUsage).map(([model, usage]) => ({
      model,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      cacheReadTokens: usage.cacheReadInputTokens,
      cacheWriteTokens: usage.cacheCreationInputTokens,
      costUSD: usage.costUSD,
    })),
  };
};

export const sessionCost = async (transcriptPath: string): Promise<SessionCost | null> => {
  const {mtimeMs, size} = await stat(transcriptPath);
  const key = `${mtimeMs}:${size}`;
  const cached = cache.get(transcriptPath);
  if (cached?.key === key) {
    return cached.cost;
  }
  const line = await findLastLine(transcriptPath, (text) => text.includes('"type":"cost-state"'));
  const cost = line === null ? null : parseCostState(line);
  cache.set(transcriptPath, {key, cost});
  return cost;
};
