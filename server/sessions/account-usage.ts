import {claudeConfigDirs} from "../claude/config.js";
import type {AccountUsage, LimitWindow} from "../../shared/sessions.js";
import {probeUsage, type UsageReport, type UsageWindow} from "./usage-probe.js";

/**
 * Every Claude account's subscription limits for the panel: the 5-hour session window and the
 * 7-day weekly one. A probe starts a `claude` process, so an answer is kept for a minute after it
 * arrives, and requests while a probe runs share it. A failed account carries its error instead
 * of failing the others.
 */

const CACHE_MS = 60_000;
const ATTEMPTS = 2;

// `settledAt` is null while the probe runs: a slow probe is never doubled by the next poll.
type Cached = {settledAt: number | null; usage: Promise<AccountUsage>};

const cache = new Map<string, Cached>();

const windowOf = (window: UsageWindow | null | undefined): LimitWindow | null =>
  window === null || window === undefined ? null : {percent: window.utilization, resetsAt: window.resets_at};

const probeWithRetries = async (configDir: string): Promise<UsageReport> => {
  let lastError: Error = new Error(`get_usage on ${configDir} was never attempted`);
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      return await probeUsage(configDir);
    } catch (error) {
      lastError = error as Error;
      console.warn("account usage probe failed", {configDir, attempt, of: ATTEMPTS, error: lastError.message});
    }
  }
  throw lastError;
};

const readAccount = async (configDir: string): Promise<AccountUsage> => {
  const checkedAt = new Date().toISOString();
  try {
    const report = await probeWithRetries(configDir);
    return report.rate_limits_available
      ? {configDir, checkedAt, status: "limits", plan: report.subscription_type,
        fiveHour: windowOf(report.rate_limits?.five_hour), sevenDay: windowOf(report.rate_limits?.seven_day)}
      : {configDir, checkedAt, status: "no_plan"};
  } catch (error) {
    // Shown on the account's card; the other accounts still load.
    console.error("account usage unavailable", {configDir, error: (error as Error).message});
    return {configDir, checkedAt, status: "error", error: (error as Error).message};
  }
};

const accountUsage = (configDir: string, now: number): Promise<AccountUsage> => {
  const cached = cache.get(configDir);
  if (cached !== undefined && (cached.settledAt === null || now - cached.settledAt < CACHE_MS)) {
    return cached.usage;
  }
  const entry: Cached = {settledAt: null, usage: readAccount(configDir)};
  // readAccount never rejects: a failure is an AccountUsage of its own.
  void entry.usage.then(() => { entry.settledAt = Date.now(); });
  cache.set(configDir, entry);
  return entry.usage;
};

export const accountsUsage = (): Promise<AccountUsage[]> => {
  const now = Date.now();
  return Promise.all(claudeConfigDirs().map((configDir) => accountUsage(configDir, now)));
};
