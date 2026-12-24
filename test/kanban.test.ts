import {describe, expect, it} from "vitest";
import type {CardClass} from "../shared/cards";
import {isMoveKey, keyTarget, NONE} from "../web/src/cards/views/kanbanColumns";
import {asksToStart} from "../web/src/work/card-work";

describe("kanban keyboard", () => {
  const columns = ["todo", "doing", "done", NONE];

  it("moves only on Alt+←/→ with no other modifier", () => {
    const keys = {altKey: true, ctrlKey: false, metaKey: false, shiftKey: false};
    expect(isMoveKey({...keys, key: "ArrowLeft"})).toBe(true);
    expect(isMoveKey({...keys, altKey: false, key: "ArrowRight"})).toBe(false);
    expect(isMoveKey({...keys, key: "ArrowUp"})).toBe(false);
    expect(isMoveKey({...keys, metaKey: true, key: "ArrowLeft"})).toBe(false);
    expect(isMoveKey({...keys, shiftKey: true, key: "ArrowRight"})).toBe(false);
  });

  it("goes to the next column, stops at the edges and never into the empty column", () => {
    expect(keyTarget(columns, "todo", "ArrowRight")).toBe("doing");
    expect(keyTarget(columns, "doing", "ArrowLeft")).toBe("todo");
    expect(keyTarget(columns, "todo", "ArrowLeft")).toBeNull();
    expect(keyTarget(columns, "done", "ArrowRight")).toBeNull();
    expect(keyTarget(columns, NONE, "ArrowRight")).toBe("todo");
  });
});

describe("moving a card by hand", () => {
  const cls = (work: object | null): CardClass => ({settings: {work}}) as unknown as CardClass;
  const flow = cls({field: "status", agents: {review: "qa"}, auto: ["review"]});

  it("asks to start an agent only at an auto stage of the flow's own field", () => {
    expect(asksToStart(flow, "status", "review")).toBe(true);
    expect(asksToStart(flow, "status", "doing")).toBe(false);
    expect(asksToStart(flow, "status", NONE)).toBe(false);
    expect(asksToStart(flow, "priority", "review")).toBe(false);
    expect(asksToStart(cls({field: "status", auto: null}), "status", "review")).toBe(false);
    expect(asksToStart(cls(null), "status", "review")).toBe(false);
  });
});
