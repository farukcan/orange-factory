import {afterAll, describe, expect, it, vi} from "vitest";
import type {CardSchema} from "../shared/cards.js";
import {hasBadNumber, missingFields, newCardFields, sentFields, startValues} from "../web/src/cards/new-card.js";

// The router reads the address when it loads, so these must exist before the imports run.
vi.hoisted(() => {
  vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined});
  vi.stubGlobal("localStorage", {getItem: () => "en"});
});

afterAll(() => vi.unstubAllGlobals());

/** Which fields the new card form asks, and what stops it (MD-025). */

const JOB: CardSchema = {
  required: ["title", "status", "created", "urgent"],
  properties: {
    title: {type: "string"}, plan: {type: "string"}, status: {enum: ["todo", "done"], default: "todo"},
    created: {type: "string", format: "date"}, size: {type: "integer", default: 3}, urgent: {type: "boolean"},
  },
};
const HD: CardSchema = {
  required: ["title", "status", "created", "priority", "options"],
  properties: {
    title: {type: "string"}, status: {enum: ["pending"], default: "pending"}, created: {type: "string"},
    priority: {enum: ["low", "normal"], default: "normal"}, session: {type: "string"}, options: {type: "array", items: {type: "object"}},
  },
};
const names = (schema: CardSchema, role: Parameters<typeof newCardFields>[1]): string[] => newCardFields(schema, role).map((field) => field.name);

describe("fields of the new card form", () => {
  it("asks everything but created: title, required, optional", () => {
    expect(names(JOB, null)).toEqual(["title", "status", "urgent", "plan", "size"]);
  });

  it("asks only the required ones in a class with a role, without status", () => {
    expect(names(HD, "human-decision")).toEqual(["title", "priority", "options"]);
  });

  it("starts with the defaults, a required checkbox as no", () => {
    expect(startValues(newCardFields(JOB, null))).toEqual({status: "todo", size: 3, urgent: false});
  });
});

describe("a bad value in a number field", () => {
  it.each([["abc", true], ["1e", true], [5.5, true], [5, false], [undefined, false]])("%j stops the card: %j", (size, stops) => {
    expect(hasBadNumber(newCardFields(JOB, null), {title: "A", size})).toBe(stops);
  });
});

describe("a bad item in a number list (JOB-110)", () => {
  const fields = newCardFields({required: ["title"], properties: {title: {type: "string"}, counts: {type: "array", items: {type: "integer"}}}}, null);

  it.each([[[1, 2.5], true], [[1, "x"], true], [[1, 2], false], [[], false], [undefined, false]])("%j stops the card: %j", (counts, stops) => {
    expect(hasBadNumber(fields, {title: "A", counts})).toBe(stops);
  });
});

describe("empty required fields", () => {
  const fields = newCardFields(JOB, null);

  it.each([[undefined], [null], [""], ["  "]])("%j counts as empty", (title) => {
    expect(missingFields(fields, {...startValues(fields), title})).toEqual(["title"]);
  });

  it("counts an emptied list as empty", () => {
    const meeting = newCardFields({required: ["title", "participants"], properties: {title: {type: "string"}, participants: {type: "array", items: {type: "string"}}}}, "meeting");
    expect(missingFields(meeting, {title: "A", participants: []})).toEqual(["participants"]);
    expect(missingFields(meeting, {title: "A", participants: ["qa"]})).toEqual([]);
  });

  it("lets a no, a zero and empty optional fields through", () => {
    expect(missingFields(fields, {title: "A", status: 0, urgent: false})).toEqual([]);
  });

  it("does not stop on a list the form cannot fill, and does not send it", () => {
    const decision = newCardFields(HD, "human-decision");
    const values = {...startValues(decision), title: "A"};
    expect(missingFields(decision, values)).toEqual([]);
    expect(sentFields(decision, values)).toEqual({priority: "normal"});
  });

  it("sends an emptied field as null, never the title", () => {
    expect(sentFields(fields, {title: "A", status: "todo", urgent: false, plan: "PLAN-001", size: undefined}))
      .toEqual({status: "todo", urgent: false, plan: "PLAN-001", size: null});
  });
});
