import {mkdtemp, readdir, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";

// ROOT is process.cwd() at import: a throwaway project, imported after the chdir.
const home = process.cwd();
const dir = await mkdtemp(path.join(tmpdir(), "of-decisions-"));
process.chdir(dir);
const {installDecisions} = await import("../server/decisions/install");
const {CARD_NEW_RULE} = await import("../server/catalog/install");
const {loadCardIndex} = await import("../server/cards/load");
const {createCard} = await import("../server/cards/write");
const {contestMeetingDecision, decideHuman} = await import("../server/decisions/decide");
const {startMeeting} = await import("../server/decisions/meeting");
const {splitMarkdown, withFields} = await import("../shared/markdown");

const SESSION = "11111111-2222-3333-4444-555555555555";

/** A new card of a class with `fields` set, as an agent would fill it. */
const card = async (classPath: string, title: string, fields: Record<string, unknown>): Promise<{id: string; file: string}> => {
  const created = await createCard({classPath, title, fields: {}, body: ""});
  const file = path.join(dir, created.path);
  await writeFile(file, withFields(await readFile(file, "utf8"), fields));
  return {id: created.id, file};
};

const fieldsOf = async (file: string): Promise<Record<string, unknown>> => {
  const {frontmatter} = splitMarkdown(await readFile(file, "utf8"));
  return frontmatter.kind === "data" ? frontmatter.data as Record<string, unknown> : {};
};

afterAll(async () => {
  process.chdir(home);
  await rm(dir, {recursive: true, force: true});
});

describe("decisions install", () => {
  it("copies the four classes and two skills once, naming the chosen folder, and they load clean", async () => {
    const first = await installDecisions("kararlar", "tr");
    expect(first.created).toHaveLength(7);
    expect(JSON.parse(await readFile(path.join(dir, ".claude/settings.json"), "utf8")))
      .toEqual({permissions: {allow: [CARD_NEW_RULE]}});
    expect(first.tracked).toEqual([]);
    expect(await readFile(path.join(dir, ".claude/skills/of-decide/SKILL.md"), "utf8")).toContain("card new kararlar/<folder>");
    const index = await loadCardIndex();
    expect(index.classes.map((cls) => [cls.path, cls.settings?.role, cls.error]).sort()).toEqual([
      ["kararlar/agent-decisions", "agent-decision", null],
      ["kararlar/human-decisions", "human-decision", null],
      ["kararlar/meeting-decisions", "meeting-decision", null],
      ["kararlar/meetings", "meeting", null],
    ]);
    const again = await installDecisions("kararlar", "tr");
    expect(again).toEqual({created: [], tracked: first.created.slice(0, 6), local: []});
  });

  it("decides a pending human decision once, queueing the message for its closed session", async () => {
    const hd = await card("kararlar/human-decisions", "Hangi veritabanı?", {session: SESSION, options: [{title: "Postgres"}, {title: "SQLite"}]});
    const notice = await decideHuman({id: hd.id, decision: "Postgres", note: "basit tut"});
    expect(notice).toMatchObject({kind: "waiting", sessionId: SESSION});
    expect(notice.kind === "waiting" ? notice.text : "").toContain("Decision: Postgres\nNote: basit tut");
    expect(await fieldsOf(hd.file)).toMatchObject({status: "decided", decision: "Postgres", note: "basit tut"});
    expect(await readdir(path.join(dir, ".orange-factory/cache/inbox"))).toHaveLength(1);
    await expect(decideHuman({id: hd.id, decision: "SQLite", note: ""})).rejects.toMatchObject({status: 409});
  });

  it("refuses a decision its message could not carry, before writing the card", async () => {
    const hd = await card("kararlar/human-decisions", "Etiket", {session: SESSION, options: [{title: "A"}, {title: "B"}]});
    await expect(decideHuman({id: hd.id, decision: "A", note: "x </panel-message> y"})).rejects.toMatchObject({status: 400});
    expect(await fieldsOf(hd.file)).toMatchObject({status: "pending"});
  });

  it("contests an active meeting decision; a meeting with no session tells no one", async () => {
    const mtg = await card("kararlar/meetings", "Mimari", {participants: ["architect"]});
    const md = await card("kararlar/meeting-decisions", "REST kullan", {meeting: mtg.id});
    expect(await contestMeetingDecision({id: md.id, note: "GraphQL de düşünülsün"})).toEqual({kind: "none"});
    expect(await fieldsOf(md.file)).toMatchObject({status: "contested", contest_note: "GraphQL de düşünülsün"});
    await expect(decideHuman({id: md.id, decision: "x", note: ""})).rejects.toMatchObject({status: 400});
  });

  it("refuses a meeting before writing its card: wrong class, unknown agent", async () => {
    const session = {configDir: null, model: "haiku", agent: null, permissionMode: "auto", effort: null} as const;
    const request = {classPath: "kararlar/meetings", title: "Yeni", agenda: "Konu", participants: ["nobody-here"], maxRounds: 3, session};
    const before = (await loadCardIndex()).cards.length;
    await expect(startMeeting({...request, classPath: "kararlar/human-decisions"}, "http://x")).rejects.toMatchObject({status: 400});
    await expect(startMeeting(request, "http://x")).rejects.toMatchObject({status: 400});
    expect((await loadCardIndex()).cards).toHaveLength(before);
  });
});
