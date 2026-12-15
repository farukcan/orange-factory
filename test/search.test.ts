import {appendFile, mkdir, mkdtemp, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";
import {foldText, markWords, matchesAll, queryWords} from "../shared/search";
import {searchTranscript} from "../server/sessions/search";
import {subagentFiles} from "../server/sessions/subagents";
import {eventWindow} from "../server/transcripts/window";

const dir = await mkdtemp(path.join(tmpdir(), "of-search-"));
afterAll(() => rm(dir, {recursive: true, force: true}));

const at = (minute: number): string => `2026-12-15T10:${String(minute).padStart(2, "0")}:00.000Z`;
const user = (uuid: string, minute: number, content: string): string =>
  `${JSON.stringify({type: "user", uuid, timestamp: at(minute), message: {role: "user", content}})}\n`;
const assistant = (uuid: string, minute: number, blocks: object[]): string =>
  `${JSON.stringify({type: "assistant", uuid, timestamp: at(minute), message: {content: blocks}})}\n`;

describe("search matching", () => {
  it("needs every word, in any order, ignoring case and the dotted / dotless i", () => {
    const words = queryWords("  İstanbul KARAR ");
    expect(words).toEqual(["istanbul", "karar"]);
    expect(matchesAll(foldText("Karar: ISTANBUL ofisi"), words)).toBe(true);
    expect(matchesAll(foldText("istanbul ofisi"), words)).toBe(false);
  });

  it("marks where the words occur, keeping the original letters", () => {
    expect(markWords("Ilık su, ılık", ["ilik"])).toEqual([{text: "Ilık", hit: true}, {text: " su, ", hit: false}, {text: "ılık", hit: true}]);
    expect(markWords("abc", [""])).toEqual([{text: "abc", hit: false}]);
  });
});

describe("transcript search", () => {
  it("finds typed text and Claude's replies, not thinking or tools, and reads on from where it stopped", async () => {
    const file = path.join(dir, "session.jsonl");
    await writeFile(file, user("u1", 1, "<system-reminder>npm yayını</system-reminder>Yayın için npm mi?")
      + assistant("a1", 2, [{type: "thinking", thinking: "npm yayını düşün"}, {type: "text", text: "Evet, npm yayını seçildi."}])
      + assistant("a2", 3, [{type: "tool_use", id: "t1", name: "Bash", input: {command: "npm yayını"}}]));
    const first = await searchTranscript(file, null, queryWords("NPM yayın"));
    expect(first.total).toBe(2);
    expect(first.hits.map((hit) => [hit.eventId, hit.kind])).toEqual([["u1:user", "user"], ["a1:1", "assistant"]]);
    expect(first.hits[1].snippet).toBe("Evet, npm yayını seçildi.");
    await appendFile(file, user("u2", 4, "npm yayını tamam") + user("u3", 5, "npm yayını bitti"));
    const second = await searchTranscript(file, "abc12345", queryWords("npm yayın"));
    expect(second.total).toBe(4);
    expect(second.hits).toHaveLength(3);
    expect(second.hits[0].agentId).toBe("abc12345");
  });

  it("cuts a long message around its first match", async () => {
    const file = path.join(dir, "long.jsonl");
    await writeFile(file, user("u1", 1, `${"x ".repeat(100)}bulunan kelime${" y".repeat(200)}`));
    const {hits} = await searchTranscript(file, null, ["bulunan"]);
    expect(hits[0].snippet.startsWith("…")).toBe(true);
    expect(hits[0].snippet.endsWith("…")).toBe(true);
    expect(hits[0].snippet).toContain("bulunan kelime");
  });
});

describe("subagent files", () => {
  it("lists the subagents with a meta and a transcript only", async () => {
    const sub = path.join(dir, "s1", "subagents");
    await mkdir(sub, {recursive: true});
    await Promise.all(["agent-abcd1234.meta.json", "agent-abcd1234.jsonl", "agent-nolines1.meta.json", "agent-nometa12.jsonl"]
      .map((name) => writeFile(path.join(sub, name), "")));
    expect(await subagentFiles(path.join(dir, "s1.jsonl"))).toEqual([{agentId: "abcd1234", file: path.join(sub, "agent-abcd1234.jsonl")}]);
  });
});

describe("event window", () => {
  it("returns the events around one, and how many older ones it left out", async () => {
    const file = path.join(dir, "window.jsonl");
    await writeFile(file, Array.from({length: 500}, (_, index) => user(`u${index}`, index % 60, `mesaj ${index}`)).join(""));
    const window = await eventWindow(file, "/api/sessions/x", "u300:user");
    expect(window.hidden).toBe(100);
    expect(window.events).toHaveLength(400);
    expect(window.events[200].id).toBe("u300:user");
    await expect(eventWindow(file, "/api/sessions/x", "missing")).rejects.toThrow("has no event missing");
  });
});
