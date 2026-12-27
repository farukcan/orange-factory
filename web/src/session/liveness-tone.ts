import type {SessionLiveness} from "../../../shared/sessions";

/** The chip tone of each session state: green works, blue waits for a message, grey is closed. */
export const LIVENESS_TONE: Record<SessionLiveness, "live" | "idle" | "neutral"> = {
  panel_running: "live",
  panel_idle: "idle",
  terminal_active: "live",
  inactive: "neutral",
};
