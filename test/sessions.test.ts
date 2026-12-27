import {appendFile, mkdtemp, rm, stat, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";
import {startSchema} from "../server/sessions/start-request";
import {sessionStatus} from "../server/sessions/status";
import {readLinesUpTo} from "../server/transcripts/read";
import {renameSession, sessionNames} from "../server/transcripts/title";

const ID = "11111111-2222-3333-4444-555555555555";
const dir = await mkdtemp(path.join(tmpdir(), "of-sessions-"));
afterAll(() => rm(dir, {recursive: true, force: true}));

const line = (value: object): string => `${JSON.stringify(value)}\n`;

describe("session title", () => {
  it("takes the first typed prompt, then Claude Code's title, then the last custom title, reading on from where it stopped", async () => {
    const file = path.join(dir, `${ID}.jsonl`);
    await writeFile(file, line({type: "user", isMeta: true, message: {content: "<local-command-caveat>x"}})
      + line({type: "user", message: {content: "<system-reminder>r</system-reminder>Kartları   düzelt\nlütfen"}}));
    expect(await sessionNames(file)).toMatchObject({title: "Kartları düzelt lütfen", titleIsPrompt: true});
    await appendFile(file, line({type: "ai-title", aiTitle: "Kart düzeltme", sessionId: ID}));
    expect(await sessionNames(file)).toMatchObject({title: "Kart düzeltme", titleIsPrompt: false});
    const {mtimeMs} = await stat(file);
    await renameSession(file, ID, "Benim adım");
    await renameSession(file, ID, "Son ad");
    expect((await sessionNames(file)).title).toBe("Son ad");
    expect((await stat(file)).mtimeMs).toBe(mtimeMs); // a rename is not activity
  });
});

describe("bounded line reads", () => {
  it("stops at the last whole line in the window and widens it for a longer line", async () => {
    const file = path.join(dir, "lines.jsonl");
    await writeFile(file, "a\nbb\ncccccccccc\nd");
    expect(await readLinesUpTo(file, 0, 6)).toEqual({lines: [{text: "a", offset: 0}, {text: "bb", offset: 2}], nextOffset: 5});
    expect(await readLinesUpTo(file, 5, 4)).toEqual({lines: [{text: "cccccccccc", offset: 5}], nextOffset: 16});
    expect(await readLinesUpTo(file, 16, 4)).toEqual({lines: [], nextOffset: 16});
  });
});

describe("start request", () => {
  const base = {prompt: "hi", configDir: "~/.claude", resumeId: null, model: "opus", agent: null, permissionMode: "auto", effort: null};

  it("accepts a plain agent name and refuses one that reads as a flag", () => {
    expect(startSchema.safeParse({...base, agent: "code-reviewer"}).success).toBe(true);
    expect(startSchema.safeParse({...base, agent: "--dangerously-skip-permissions"}).success).toBe(false);
    expect(startSchema.safeParse({...base, permissionMode: "bypassPermissions"}).success).toBe(false);
  });
});

describe("status permission mode", () => {
  it("reads it from a print session's user lines, ignoring a nested field", async () => {
    const file = path.join(dir, "mode.jsonl");
    await writeFile(file, line({type: "user", permissionMode: "default", message: {role: "user", content: "hi"}})
      + line({type: "assistant", message: {content: [{type: "tool_use", input: {permissionMode: "plan"}}]}}));
    expect((await sessionStatus(ID, {configDir: "~/.claude", transcriptPath: file})).permissionMode).toBe("default");
  });
});

describe("permission answers", () => {
  it("takes answers for AskUserQuestion only", async () => {
    const {createPermission, decidePermission, permissionDecision} = await import("../server/sessions/permissions");
    const bash = createPermission("s1", "Bash", {command: "ls"});
    expect(() => decidePermission(bash.id, {behavior: "answer", answers: {q: "a"}})).toThrow(expect.objectContaining({status: 400}));
    const ask = createPermission("s1", "AskUserQuestion", {questions: []});
    decidePermission(ask.id, {behavior: "answer", answers: {q: "a"}});
    expect(permissionDecision(ask.id)).toEqual({behavior: "answer", answers: {q: "a"}});
  });
});
