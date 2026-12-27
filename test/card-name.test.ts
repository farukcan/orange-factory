import {describe, expect, it} from "vitest";
import type {CardIndex} from "../shared/cards";
import type {SessionSummary} from "../shared/sessions";
import {nameAfterCards} from "../web/src/session/card-name";

const index = {classes: [], cards: [{id: "JOB-13", title: "On üç"}, {id: "JOB-137", title: "Adı düzelt"}]} as unknown as CardIndex;
const session = (title: string, cardId: string | null, titleIsPrompt: boolean): SessionSummary =>
  ({title, titleIsPrompt, worktree: cardId === null ? null : {path: "/w", branch: null, cardId, base: null, present: true}}) as SessionSummary;
const names = (sessions: SessionSummary[]): (string | null)[] => nameAfterCards(sessions, index).map((item) => item.title);

describe("a session started on a card", () => {
  it("is named after the card", () => {
    expect(names([
      session("Do the work on card JOB-137: /x", "JOB-137", true),
      session("JOB-13 kartındaki işi yap", "JOB-13", true),
    ])).toEqual(["JOB-137 · Adı düzelt", "JOB-13 · On üç"]);
  });

  it("keeps a given name, a prompt about something else and the main folder's", () => {
    const kept = [
      session("JOB-137 elle", "JOB-137", false),
      session("Do the work on card JOB-137: /x", "JOB-13", true),
      session("Do the work on card JOB-137: /x", null, true),
    ];
    expect(nameAfterCards(kept, index)).toEqual(kept);
  });
});

describe("a card that cannot name a session", () => {
  it("leaves the first message while the index loads, or when the card is gone or untitled", () => {
    const sessions = [session("Do the work on card JOB-9: /x", "JOB-9", true)];
    const untitled = {classes: [], cards: [{id: "JOB-9", title: null}]} as unknown as CardIndex;
    for (const cards of [null, index, untitled]) {
      expect(nameAfterCards(sessions, cards)).toEqual(sessions);
    }
  });
});
