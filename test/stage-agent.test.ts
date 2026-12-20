import {describe, expect, it} from "vitest";
import type {Card, CardClass} from "../shared/cards";
import type {SessionSummary} from "../shared/sessions";
import {agentMove, cardMove, sendBackTarget, stageAgent} from "../web/src/work/card-work";

describe("the agent and the agent's own move of a stage", () => {
  const cls = (work: object | null): CardClass => ({settings: {work}}) as unknown as CardClass;
  const card = (data: object): Card => ({data}) as unknown as Card;
  const flow = cls({field: "status", start: {todo: "doing", review: "review"}, send_back: {review: "doing"},
    by_agent: {doing: "review"}, agents: {doing: "developer", review: "qa"}});

  it("takes the stage the card is in while the session works: where the move takes it, else where it is", () => {
    const todo = card({status: "todo"});
    expect(stageAgent(flow, todo, cardMove(flow, todo, "start"), "last")).toBe("developer");
    expect(agentMove(flow, todo, cardMove(flow, todo, "start"))).toEqual({field: "status", to: "review"});
    const review = card({status: "review"});
    expect(stageAgent(flow, review, null, "last")).toBe("qa");
    expect(agentMove(flow, review, null)).toBeNull();
    expect(stageAgent(flow, review, cardMove(flow, review, "send_back"), "last")).toBe("developer");
  });

  it("takes the stage the card is in now when it is left there (the move box off)", () => {
    const todo = card({status: "todo"});
    const left = cls({field: "status", start: {todo: "doing"}, by_agent: {todo: "doing", doing: "review"}, agents: {todo: "pm", doing: "developer"}});
    expect(stageAgent(left, todo, null, "last")).toBe("pm");
    expect(agentMove(left, todo, null)).toEqual({field: "status", to: "doing"});
  });

  it("sends back to the last session of the stage's agent, a new one when it has none, else the last session", () => {
    const session = (sessionId: string, agent: string | null): SessionSummary => ({sessionId, agent}) as unknown as SessionSummary;
    const sessions = [session("a", "developer"), session("b", "qa")];
    const review = card({status: "review"});
    expect(sendBackTarget(flow, review, sessions)?.sessionId).toBe("a");
    expect(sendBackTarget(flow, review, [session("b", "qa")])).toBeNull();
    expect(sendBackTarget(flow, card({status: "done"}), sessions)?.sessionId).toBe("b");
    expect(sendBackTarget(cls(null), review, [])).toBeNull();
  });

  it("falls back to the last session's agent where the flow names none", () => {
    expect(stageAgent(flow, card({status: "done"}), null, "last")).toBe("last");
    expect(stageAgent(cls(null), card({status: "todo"}), null, null)).toBeNull();
    expect(agentMove(cls(null), card({status: "doing"}), null)).toBeNull();
  });
});
