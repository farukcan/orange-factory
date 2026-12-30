import {execFile, spawnSync} from "node:child_process";
import {mkdtempSync, readFileSync, realpathSync, rmSync, statSync} from "node:fs";
import {mkdir, readdir, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it, vi} from "vitest";
import {stringify} from "yaml";
import type {WorkEvent} from "../shared/cards";
import type {SessionTurn} from "../shared/sessions";

// ROOT is process.cwd() at import: a throwaway project, imported after the chdir. Past 100 lines on purpose: the cases
// share that project and its card classes.
const turns = vi.hoisted(() => new Map<string, unknown>());
vi.mock("../server/sessions/summary", () => ({sessionTurn: async (id: string) => turns.get(id) ?? null}));
const before = process.cwd();
const root = realpathSync(mkdtempSync(path.join(tmpdir(), "of-cards-")));
process.chdir(root);
const {loadCardIndex} = await import("../server/cards/load");
const {applyWork, clearQa, noted} = await import("../server/cards/work");
const {qaResult} = await import("../web/src/work/card-work");
const {createCard} = await import("../server/cards/write");
const {reviewWhenOver} = await import("../server/work/auto-review");

afterAll(() => {
  process.chdir(before);
  rmSync(root, {recursive: true, force: true});
});

/** A class of its own per case: `statuses` as its enum, `work` as its map (null: the class has none). */
const cardClass = async (dir: string, statuses: string[], work: Record<string, unknown> | null): Promise<void> => {
  await mkdir(dir);
  await writeFile(`${dir}/schema.yaml`, stringify({type: "object", required: ["title"], properties: {title: {type: "string"}, status: {enum: statuses, default: statuses[0]}}}));
  await writeFile(`${dir}/index.yaml`, stringify({title: dir, prefix: dir.toUpperCase(), ...(work === null ? {} : {work})}));
};

const classOf = async (dir: string) => (await loadCardIndex()).classes.find((cls) => cls.path === dir)!;
const move = async (dir: string, card: string, event: WorkEvent) => applyWork(await classOf(dir), card, event);

describe("QA result", () => {
  it("is emptied only when QA starts, and read only where the class has the field", async () => {
    await cardClass("qafield", ["a"], null);
    await writeFile("qafield/schema.yaml", stringify({type: "object", properties: {title: {type: "string"}, qa: {enum: ["passed", "failed"]}}}));
    await cardClass("noqa", ["a"], null);
    const text = "---\ntitle: X\nqa: failed\n---\nbody\n";
    for (const dir of ["qafield", "noqa"]) {
      await writeFile(`${dir}/X-001-x.md`, text);
    }
    const [withField, without] = [await classOf("qafield"), await classOf("noqa")];
    const card = async (dir: string) => (await loadCardIndex()).cards.find((candidate) => candidate.classPath === dir)!;
    expect([qaResult(withField, await card("qafield")), qaResult(without, await card("noqa"))]).toEqual(["failed", null]);
    await clearQa(withField, "qafield/X-001-x.md", "developer");
    await clearQa(without, "noqa/X-001-x.md", "qa");
    expect([readFileSync("qafield/X-001-x.md", "utf8"), readFileSync("noqa/X-001-x.md", "utf8")]).toEqual([text, text]);
    await clearQa(withField, "qafield/X-001-x.md", "qa");
    expect(readFileSync("qafield/X-001-x.md", "utf8")).toMatch(/^---\ntitle: X\n---\nbody\n\n- panel: qa: failed → — · QA started/);
    expect(qaResult(withField, await card("qafield"))).toBeNull();
  });
});

describe("work map", () => {
  it("moves a card through a flow of the project's own statuses and leaves a trace", async () => {
    await cardClass("flow", ["fikir", "yapılıyor", "bakılıyor"], {field: "status", start: {fikir: "yapılıyor"}, review: {"yapılıyor": "bakılıyor"}});
    const {path: card} = await createCard({classPath: "flow", title: "İş", fields: {}, body: ""});
    await writeFile(card, `${readFileSync(card, "utf8")}\nGövde.\n`);
    expect(await move("flow", card, "start")).toEqual({from: "fikir", to: "yapılıyor"});
    expect(await move("flow", card, "review")).toEqual({from: "yapılıyor", to: "bakılıyor"});
    expect(readFileSync(card, "utf8")).toMatch(new RegExp("^---\\ntitle: İş\\nstatus: bakılıyor\\n---\\n\\nGövde\\.\\n\\n"
      + "- panel: fikir → yapılıyor · work\\.start · \\d{4}-\\d\\d-\\d\\d \\d\\d:\\d\\d\\n- panel: yapılıyor → bakılıyor · work\\.review · .*\\n$"));
  });

  it("writes nothing when the status is not in the map: an agent moved the card elsewhere", async () => {
    const card = "flow/FLOW-050-x.md";
    await writeFile(card, "---\ntitle: X\nstatus: bakılıyor\n---\n");
    const {mtimeMs} = statSync(card);
    expect(await move("flow", card, "start")).toBeNull();
    expect(await move("flow", card, "merge")).toBeNull();
    expect(statSync(card).mtimeMs).toBe(mtimeMs);
  });

  it("never touches a card of a class without a map", async () => {
    await cardClass("plain", ["todo", "doing"], null);
    const text = "---\n# kept\ntitle:   'X'\nstatus: todo\n---\nbody";
    await writeFile("plain/PLAIN-001-x.md", text);
    expect(await move("plain", "plain/PLAIN-001-x.md", "start")).toBeNull();
    expect(readFileSync("plain/PLAIN-001-x.md", "utf8")).toBe(text);
  });

  it("reports a map that names an unknown status, field or agent-less auto stage, and warns about an unknown event", async () => {
    await cardClass("bad1", ["todo", "doing"], {field: "status", start: {todo: "dooing"}});
    await cardClass("bad2", ["todo", "doing"], {field: "status", begin: {todo: "doing"}});
    await cardClass("bad3", ["todo", "doing"], {field: "title", start: {todo: "doing"}});
    expect((await classOf("bad1")).error).toContain('work.start "dooing" not in the enum of "status" (todo, doing)');
    expect(await classOf("bad2")).toMatchObject({error: null, warnings: [expect.stringContaining("work.begin")]});
    expect((await classOf("bad3")).error).toContain('"title" is not an enum field');
    await cardClass("bad4", ["todo", "doing"], {field: "status", by_agent: {doing: "done"}, agents: {qa: "qa"}, auto: ["doing"]});
    expect((await classOf("bad4")).error).toBe('index.yaml: work.by_agent "done" not in the enum of "status" (todo, doing); '
      + 'work.agents "qa" not in the enum of "status" (todo, doing); work.auto "doing" has no agent in work.agents');
  });
});

describe("the end of a turn", () => {
  it("hands the card to review only when the session waits after a good turn, and only where the flow has the move", async () => {
    await cardClass("auto", ["todo", "doing", "review"], {field: "status", review: {doing: "review"}});
    await cardClass("none", ["todo", "doing"], null);
    const card = async (id: string, status: string, turn: SessionTurn | null): Promise<string> => {
      const file = `${id.split("-")[0].toLowerCase()}/${id}-x.md`;
      await writeFile(file, `---\ntitle: X\nstatus: ${status}\n---\n`);
      turns.set(id, turn);
      await reviewWhenOver(id, id);
      return /status: (.*)/.exec(readFileSync(file, "utf8"))![1];
    };
    expect(await Promise.all([card("AUTO-001", "doing", {state: "done", files: 2}), card("AUTO-002", "doing", null), card("AUTO-003", "doing", {state: "stopped", files: 2}),
      card("AUTO-004", "doing", {state: "unknown", files: null}), card("AUTO-005", "todo", {state: "done", files: 2}), card("NONE-001", "doing", {state: "done", files: 2})]))
      .toEqual(["review", "doing", "doing", "doing", "todo", "doing"]);
  });
});

describe("card new", () => {
  it("gives parallel calls different ids and leaves no lock", async () => {
    await cardClass("many", ["todo"], null);
    const cards = await Promise.all(Array.from({length: 8}, (_, i) => createCard({classPath: "many", title: `Kart ${i}`, fields: {}, body: ""})));
    expect(new Set(cards.map((card) => card.id)).size).toBe(8);
    expect((await readdir("many")).filter((name) => name.startsWith("."))).toEqual([]);
  });

  it("says which file to delete when a lock was left behind", async () => {
    await writeFile("many/.card-new.lock", "");
    await expect(createCard({classPath: "many", title: "X", fields: {}, body: ""})).rejects.toMatchObject({status: 409, message: expect.stringContaining("many/.card-new.lock")});
    rmSync("many/.card-new.lock");
  }, 10_000);
});

describe("the CLI in a worktree", () => {
  const run = (cwd: string, command: string, ...args: string[]): Promise<{stdout: string; stderr: string}> => new Promise((resolve, reject) =>
    execFile(command, args, {cwd}, (error, stdout, stderr) => (error === null ? resolve({stdout, stderr}) : reject(new Error(`${error.message}\n${stderr}`)))));

  it("creates and validates the main folder's cards", async () => {
    // The built CLI: run `npm run build` after changing it (npm ci builds too).
    const cli = path.join(before, "bin/orange-factory.js");
    const repo = path.join(root, "repo");
    await mkdir(repo);
    await run(repo, "git", "init", "-q", "-b", "main");
    await cardClass("repo/job", ["todo"], null);
    await writeFile("repo/job/index.yaml", "title: Jobs\nprefix: JOB\n");
    await run(repo, "git", "add", ".");
    await run(repo, "git", "-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-qm", "x");
    await run(repo, "git", "worktree", "add", "-q", path.join(root, "tree"));
    for (const classPath of ["job", path.join(repo, "job")]) {
      const {stdout} = await run(path.join(root, "tree"), process.execPath, cli, "card", "new", classPath, "Kart");
      expect(stdout.trim().startsWith(path.join(repo, "job/JOB-00"))).toBe(true);
      expect(readFileSync(stdout.trim(), "utf8")).toBe("---\ntitle: Kart\nstatus: todo\n---\n");
    }
    const {stdout, stderr} = await run(path.join(root, "tree"), process.execPath, cli, "validate");
    expect(stdout).toContain("2 cards in 1 classes: 0 invalid");
    expect(stderr).toContain(repo);
    const env = Object.fromEntries(Object.entries({...process.env, HOME: root}).filter(([key]) => key !== "CLAUDECODE"));
    const workStart = (...args: string[]) => spawnSync(process.execPath, [cli, "work", "start", ...args], {cwd: path.join(root, "tree"), env, encoding: "utf8"});
    expect(workStart("JOB-001")).toMatchObject({status: 1, stderr: expect.stringContaining(`no panel is open for ${repo};`)});
    expect([workStart(), workStart("JOB-001", "--account"), workStart("--account", "x")].map(({status}) => status)).toEqual([2, 2, 2]);
    await writeFile("repo/job/JOB-009-bad.md", "---\nstatus: todo\n---\n");
    expect(spawnSync(process.execPath, [cli, "validate"], {cwd: path.join(root, "tree"), encoding: "utf8"}))
      .toMatchObject({status: 1, stdout: expect.stringContaining(`${path.join(repo, "job/JOB-009-bad.md")}: `)});
  });
});

describe("a note on a card", () => {
  it("joins the panel's earlier lines as one list", () => {
    const at = new Date(2026, 11, 21, 3, 4);
    const first = noted("---\ntitle: X\n---\nbody\n", "auto-start: no agent", at);
    expect(first).toBe("---\ntitle: X\n---\nbody\n\n- panel: auto-start: no agent · 2026-12-21 03:04\n");
    expect(noted(first, "again", at)).toBe(`${first}- panel: again · 2026-12-21 03:04\n`);
    // A CRLF card gets the same lines with its own line endings.
    const crlf = noted("---\r\ntitle: X\r\n---\r\nbody\r\n", "auto-start: no agent", at);
    expect(crlf).toBe(first.replaceAll("\n", "\r\n"));
    expect(noted(crlf, "again", at)).toBe(`${crlf}- panel: again · 2026-12-21 03:04\r\n`);
  });
});
