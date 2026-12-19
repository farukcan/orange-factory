import {z} from "zod";
import {ROOT} from "../config.js";
import {probeControl} from "./control-probe.js";

/**
 * One `get_usage` control request — what `/usage` reads — to a short-lived `claude -p` on one
 * account (control-probe.ts: no prompt, no transcript, no MCP server).
 */

// The documented reply fields; `utilization` is the share of the window used, 0-100.
const windowSchema = z.object({utilization: z.number(), resets_at: z.string().nullable()});

const usageSchema = z.object({
  subscription_type: z.string().nullable(),
  // False when the account has no plan limits to report (not signed in, or an API key).
  rate_limits_available: z.boolean(),
  rate_limits: z.object({five_hour: windowSchema.nullish(), seven_day: windowSchema.nullish()}).nullable(),
});

export type UsageReport = z.infer<typeof usageSchema>;
export type UsageWindow = z.infer<typeof windowSchema>;

export const probeUsage = async (configDir: string): Promise<UsageReport> => {
  const payload = await probeControl(configDir, ROOT, [], {subtype: "get_usage", skip_behaviors: true});
  const report = usageSchema.safeParse(payload);
  if (!report.success) {
    throw new Error(`get_usage on ${configDir}: unexpected answer shape (${report.error.message}): ${JSON.stringify(payload).slice(0, 600)}`);
  }
  if (report.data.rate_limits_available && report.data.rate_limits === null) {
    // Claude Code's own usage fetch failed (rate limited or offline): worth a retry, not an empty card.
    throw new Error(`get_usage on ${configDir}: the account has plan limits but Claude Code could not fetch them`);
  }
  return report.data;
};
