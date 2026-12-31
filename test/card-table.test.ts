import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import type {Card, CardSchema} from "../shared/cards";
import {CardTable} from "../web/src/cards/views/CardTable";
import {dateTime, instant} from "../web/src/format";
import {en} from "../web/src/i18n/en";

vi.mock("../web/src/i18n/context", async () => {
  const {en: t} = await import("../web/src/i18n/en");
  return {useI18n: () => ({lang: "en", t})};
});
// Reads the browser's window as it loads.
vi.mock("../web/src/router", () => ({cardHref: (id: string) => `#/card/${id}`}));

const schema = {properties: {created: {}, story: {}, note: {}, decided_at: {}}} as unknown as CardSchema;
const card = (id: string, day: number, data: Record<string, string>): Card => ({
  id, path: `docs/jobs/${id}.md`, title: "card", data, errors: [], modifiedAt: new Date(Date.UTC(2026, 0, day)).toISOString(),
}) as unknown as Card;

const html = renderToStaticMarkup(createElement(CardTable, {schema, cards: [
  card("JOB-2", 1, {}),
  card("JOB-1", 3, {created: "2026-01-01", story: "STORY-001", note: "free text wraps", decided_at: "2026-12-26T20:24:09.545Z"}),
  card("JOB-3", 2, {}),
]}));

describe("the card table (JOB-147)", () => {
  it("opens with the last changed card first", () => {
    expect([...html.matchAll(/href="#\/card\/(JOB-\d+)"/g)].map((match) => match[1])).toEqual(["JOB-1", "JOB-3", "JOB-2"]);
    expect(html).toContain('aria-sort="descending"');
  });

  it("keeps values without a space on one line and lets free text wrap", () => {
    expect(html).toContain('<td class="nowrap">2026-01-01</td>');
    expect(html).toContain('<td class="nowrap">STORY-001</td>');
    expect(html).toContain("<td>free text wraps</td>");
  });

  it("heads a column with the readable name, the raw key in its tooltip (JOB-172)", () => {
    expect(html).toMatch(/<th lang="en" title="decided_at"[^>]*><button[^>]*>decided at</);
  });

  it("shows a time in the panel's date format, the stored text in its tooltip (JOB-172)", () => {
    const shown = dateTime("2026-12-26T20:24:09.545Z", en.locale);
    expect(html).toContain(`<td class="nowrap" title="2026-12-26T20:24:09.545Z">${shown}</td>`);
  });
});

describe("instant (JOB-172)", () => {
  it.each(["2026-12-26T20:24:09.545Z", "2026-12-26T20:24+03:00"])("reads %s as a time", (text) => {
    expect(instant(text, en.locale)).toBe(dateTime(text, en.locale));
  });

  it.each(["2026-12-26", "2026-13-26T20:24:09Z", "2026-12-26T20:24:09", "at 2026-12-26T20:24:09Z", ""])("leaves %j as it is", (text) => {
    expect(instant(text, en.locale)).toBeNull();
  });
});
