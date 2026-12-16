import {rm, writeFile} from "node:fs/promises";
import {afterAll, beforeAll, describe, expect, it} from "vitest";
import type {ContentQuery, ContentSearchResult} from "../shared/files";
import {createApp} from "../server/app";
import {contentPattern, lineMatches} from "../server/files/search";

const PORT = 4321;
const app = createApp(PORT);
const get = (query: string): Promise<Response> => app.request(`/api/files/search?${query}`, {headers: {host: `127.0.0.1:${PORT}`}});
// Built at run time, so this file's own text never holds the token the search looks for.
const TOKEN = ["of", "search", "token"].join("-");
const FIXTURES = ["of-test-search.txt", ".env.of-test"];

const query = (text: string, flags: Partial<Omit<ContentQuery, "text">>): ContentQuery =>
  ({text, caseSensitive: false, wholeWord: false, regex: false, ...flags});

beforeAll(async () => {
  await writeFile("of-test-search.txt", `first\r\nthe ${TOKEN} here\n`);
  await writeFile(".env.of-test", `SECRET=${TOKEN}\n`);
});

afterAll(async () => {
  await Promise.all(FIXTURES.map((rel) => rm(rel, {force: true})));
});

describe("contentPattern", () => {
  it("escapes plain text and honours case, whole word and regex", () => {
    expect(contentPattern(query("a.b", {})).test("axb")).toBe(false);
    expect(contentPattern(query("Kart", {})).test("kart")).toBe(true);
    expect(contentPattern(query("Kart", {caseSensitive: true})).test("kart")).toBe(false);
    expect(contentPattern(query("kart", {wholeWord: true})).test("kartlar")).toBe(false);
    expect(contentPattern(query("şey", {wholeWord: true})).test("işey")).toBe(false);
    expect(contentPattern(query("şey", {wholeWord: true})).test("bir şey.")).toBe(true);
    expect(contentPattern(query("a+b", {regex: true})).test("aab")).toBe(true);
    expect(() => contentPattern(query("a(", {regex: true}))).toThrow(/not a valid regular expression/);
    expect(() => contentPattern(query("a)|(b", {regex: true, wholeWord: true}))).toThrow(/not a valid regular expression/);
  });
});

describe("lineMatches", () => {
  it("gives the first match per line in editor units and skips empty matches", () => {
    const matches = lineMatches("one\r\ntwo two\rx", /two/gu, 10);
    expect(matches).toEqual([{line: 2, column: 1, length: 3, before: "", hit: "two", after: " two"}]);
    expect(lineMatches("a\nb", /^/gu, 10)).toEqual([]);
    expect(lineMatches("    const x = hit;", /hit/gu, 1)[0].before).toBe("const x = ");
    expect(lineMatches("x\nx\nx", /x/gu, 2)).toHaveLength(2);
    expect(lineMatches("baaa", /a*/gu, 1)[0]).toMatchObject({column: 2, hit: "aaa"});
    expect(lineMatches("\uFEFFab", /b/gu, 1)[0].column).toBe(2);
  });

  it("cuts long lines around the hit", () => {
    const [match] = lineMatches(`${"a".repeat(500)}HIT${"b".repeat(500)}`, /HIT/gu, 1);
    expect(match.column).toBe(501);
    expect(match.before).toBe(`…${"a".repeat(24)}`);
    expect(match.hit.length + match.after.length).toBe(160);
  });
});

describe("/api/files/search", () => {
  it("finds a listed file's line and never a secret file", async () => {
    const response = await get(`q=${TOKEN}&case=0&word=0&regex=0`);
    const result = await response.json() as ContentSearchResult;
    const paths = result.files.map((file) => file.path);
    expect(paths).toContain("of-test-search.txt");
    expect(paths).not.toContain(".env.of-test");
    expect(result.files.find((file) => file.path === "of-test-search.txt")?.matches[0]).toMatchObject({line: 2, column: 5});
  });

  it("stops at 500 lines and says so only when more lines match", async () => {
    const total = async (lines: number): Promise<[number, boolean]> => {
      await writeFile("of-test-search.txt", `${TOKEN}\n`.repeat(lines));
      const result = await (await get(`q=${TOKEN}&case=0&word=0&regex=0`)).json() as ContentSearchResult;
      return [result.files.reduce((sum, file) => sum + file.matches.length, 0), result.truncated];
    };
    expect(await total(500)).toEqual([500, false]);
    expect(await total(501)).toEqual([500, true]);
  });

  it("refuses a short query, a bad flag and a bad regex", async () => {
    expect((await get("q=a&case=0&word=0&regex=0")).status).toBe(400);
    expect((await get("q=ab&case=yes&word=0&regex=0")).status).toBe(400);
    expect((await get("q=a(b&case=0&word=0&regex=1")).status).toBe(400);
  });
});
