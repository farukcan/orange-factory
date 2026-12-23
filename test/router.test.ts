import {beforeEach, describe, expect, it, vi} from "vitest";

// router.ts reads `window` when it loads: a hash and a history are all it needs.
const location = {hash: ""};
const replaceState = vi.fn((_state: null, _title: string, url: string) => {
  location.hash = url;
});
vi.stubGlobal("window", {location, history: {replaceState}, addEventListener: () => undefined});
const {cardsHref, dropNew, navigate, newHref, parseRoute} = await import("../web/src/router");

describe("the `new` parameter", () => {
  beforeEach(() => {
    replaceState.mockClear();
  });

  it("is read on sessions, agents and card classes, next to the view", () => {
    expect(parseRoute(newHref("#/sessions"))).toEqual({page: "sessions", creating: true});
    expect(parseRoute("#/sessions")).toEqual({page: "sessions", creating: false});
    expect(parseRoute(newHref("#/agents"))).toEqual({page: "agents", creating: true});
    expect(parseRoute(newHref(cardsHref("docs/jobs", "kanban")))).toEqual({page: "cards", classPath: "docs/jobs", view: "kanban", creating: true});
    expect(parseRoute(newHref(cardsHref("docs/jobs", null)))).toEqual({page: "cards", classPath: "docs/jobs", view: null, creating: true});
  });

  it("is dropped in place, and the view stays", () => {
    location.hash = "#/cards/docs/jobs?view=kanban&new=1";
    dropNew();
    expect(location.hash).toBe("#/cards/docs/jobs?view=kanban");
    location.hash = "#/sessions?new=1";
    dropNew();
    expect(location.hash).toBe("#/sessions");
    expect(replaceState).toHaveBeenCalledTimes(2);
  });

  it("leaves a hash without it alone", () => {
    location.hash = "#/sessions/abc?event=e%201";
    dropNew();
    expect(replaceState).not.toHaveBeenCalled();
  });

  it("is dropped from the entry a created record navigates away from", () => {
    location.hash = "#/cards/docs/jobs?new=1";
    navigate("#/card/JOB-001");
    expect(replaceState).toHaveBeenCalledWith(null, "", "#/cards/docs/jobs");
    expect(location.hash).toBe("#/card/JOB-001");
  });
});
