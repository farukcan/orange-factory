import {describe, expect, it} from "vitest";
import {LIVENESS_TONE} from "../web/src/session/liveness-tone";

describe("chip tone of a session state", () => {
  it("shows a session waiting for a message apart from a working one (JOB-173)", () => {
    expect(LIVENESS_TONE).toEqual({panel_running: "live", panel_idle: "idle", terminal_active: "live", inactive: "neutral"});
  });
});
