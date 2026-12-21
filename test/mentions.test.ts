import {describe, expect, it} from "vitest";
import type {SessionSummary} from "../shared/sessions";
import {mentioningSessions} from "../web/src/work/card-work";

const session = (sessionId: string, lastActivityAt: string, cardId: string | null): SessionSummary =>
  ({sessionId, lastActivityAt, worktree: cardId === null ? null : {cardId}}) as SessionSummary;

describe("mentioningSessions", () => {
  it("keeps the matches outside the card's worktree, newest first", () => {
    const sessions = [session("old", "2026-01-01", null), session("own", "2026-01-04", "JOB-001"),
      session("other", "2026-01-03", "JOB-002"), session("silent", "2026-01-02", null)];
    const results = new Map([["old", 1], ["own", 1], ["other", 1]]);
    expect(mentioningSessions(sessions, results, "JOB-001").map((found) => found.sessionId)).toEqual(["other", "old"]);
  });
});
