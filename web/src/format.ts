/** Display formatting. */

export const bytes = (value: number): string => {
  const units = ["B", "KB", "MB", "GB", "TB"];
  const power = value <= 0 ? 0 : Math.min(units.length - 1, Math.floor(Math.log(value) / Math.log(1024)));
  const scaled = value / 1024 ** power;
  return `${scaled >= 100 || power === 0 ? Math.round(scaled) : scaled.toFixed(1)} ${units[power]}`;
};

export const dateTime = (iso: string, locale: string): string =>
  new Date(iso).toLocaleString(locale, {day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"});

const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

/** A card value that is a timestamp with its zone, in the panel's date format; null for any other text. */
export const instant = (text: string, locale: string): string | null =>
  INSTANT.test(text) && !Number.isNaN(Date.parse(text)) ? dateTime(text, locale) : null;

export const time = (iso: string, locale: string): string =>
  new Date(iso).toLocaleTimeString(locale, {hour: "2-digit", minute: "2-digit", second: "2-digit"});

export const usd = (value: number | null): string => (value === null ? "—" : `$${value.toFixed(2)}`);

export const tokens = (value: number): string =>
  value >= 1e6 ? `${(value / 1e6).toFixed(1)}M` : value >= 1e3 ? `${Math.round(value / 1e3)}K` : String(value);

/** A 0-100 share as the language writes it: "%5" in tr-TR, "5%" in en-GB. */
export const percent = (value: number, digits: number, locale: string): string =>
  (value / 100).toLocaleString(locale, {style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits});

export const shortId = (id: string): string => id.slice(0, 8);

// Mirrors DEFAULT_CONFIG_DIR in server/claude/config.ts, a node module the web build cannot import.
const DEFAULT_CONFIG_DIR = "~/.claude";

const shellQuoted = (text: string): string => `'${text.replaceAll("'", "'\\''")}'`;

/** The terminal command that resumes a session on its own account (the default one is never named), in its worktree if it has one. */
export const resumeCommand = (sessionId: string, configDir: string, worktree: string | null): string =>
  `${worktree === null ? "" : `cd ${shellQuoted(worktree)} && `}${configDir === DEFAULT_CONFIG_DIR ? "" : `CLAUDE_CONFIG_DIR=${configDir} `}claude --resume ${sessionId}`;

/** The terminal command that prints one file's whole diff between two trees. */
export const diffCommand = (folder: string, from: string, tree: string, paths: string[]): string =>
  `git -C ${shellQuoted(folder)} --literal-pathspecs diff -M ${from.slice(0, 12)} ${tree.slice(0, 12)} -- ${paths.map(shellQuoted).join(" ")}`;

export type LimitLevel = "ok" | "warn" | "high";

/** How full a plan-limit window is, on the thresholds of Claude Code's own status line (85 / 60 %). */
export const limitLevel = (percent: number): LimitLevel => (percent >= 85 ? "high" : percent >= 60 ? "warn" : "ok");

const LIMIT_COLOR: Record<LimitLevel, string> = {ok: "var(--green)", warn: "var(--yellow)", high: "var(--accent)"};

/** A plan-limit meter's fill colour. */
export const limitColor = (percent: number): string => LIMIT_COLOR[limitLevel(percent)];

/** Short unit letters of a language: "g sa dk sn" / "d h m s". */
export type TimeUnits = {day: string; hour: string; minute: string; second: string};

const SECONDS_PER_DAY = 86_400;

export const duration = (seconds: number, units: TimeUnits): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}${units.hour} ${minutes}${units.minute}` : `${minutes}${units.minute}`;
};

/** Time left until an ISO instant, as "2d 5h", "3h 10m" or "12m"; "0m" once it has passed. */
export const timeLeft = (iso: string, nowMs: number, units: TimeUnits): string => {
  const seconds = Math.max(0, Math.floor((new Date(iso).getTime() - nowMs) / 1000));
  const days = Math.floor(seconds / SECONDS_PER_DAY);
  const rest = seconds % SECONDS_PER_DAY;
  return days > 0 ? `${days}${units.day} ${Math.floor(rest / 3600)}${units.hour}` : duration(rest, units);
};

/** How far into a limit window `nowMs` is, in seconds: 0 to the window's length, from the time it resets. */
export const windowElapsed = (resetsAt: string, nowMs: number, windowSeconds: number): number =>
  Math.min(windowSeconds, Math.max(0, windowSeconds - (new Date(resetsAt).getTime() - nowMs) / 1000));
