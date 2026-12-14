import type {TimeUnits} from "../format";

/** The status line's wording: reset countdowns as the terminal writes them, run times, model names, permission modes, subagent states. */

const secondsUntil = (iso: string): number => Math.max(0, Math.floor((Date.parse(iso) - Date.now()) / 1000));

/** Time left until a reset in whole minutes, as the terminal status line writes the 5-hour window's. */
export const minutesUntil = (iso: string): string => `${Math.floor(secondsUntil(iso) / 60)}m`;

/** Time left until a reset in whole hours, as the terminal status line writes the weekly window's. */
export const hoursUntil = (iso: string): string => {
  const hours = Math.floor(secondsUntil(iso) / 3600);
  return hours > 0 ? `${hours}h` : "<1h";
};

/** A running time such as a subagent's: "40s", "3m 20s", or "1h 5m" past the hour. */
export const elapsed = (seconds: number, units: TimeUnits): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = Math.floor(seconds % 60);
  return hours > 0 ? `${hours}${units.hour} ${minutes}${units.minute}`
    : minutes > 0 ? `${minutes}${units.minute} ${rest}${units.second}` : `${rest}${units.second}`;
};

// The terminal's own wording for each permission mode.
export const MODE_LABEL: Record<string, string> = {
  auto: "auto mode on", acceptEdits: "accept edits on", plan: "plan mode on",
  bypassPermissions: "bypass permissions on", dontAsk: "don't ask on", default: "default mode", manual: "manual mode",
};

const MODEL_ID = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?$/;

/** "claude-opus-5-5" → "Opus 5.5"; an id of another shape is shown as it is. */
export const modelLabel = (model: string): string => {
  const match = MODEL_ID.exec(model);
  if (match === null) {
    return model;
  }
  const [, family, major, minor] = match;
  return `${family[0].toUpperCase()}${family.slice(1)} ${minor === undefined ? major : `${major}.${minor}`}`;
};
