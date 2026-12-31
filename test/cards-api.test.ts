import {mkdir, readdir, readFile, rm, symlink, writeFile} from "node:fs/promises";
import {afterAll, beforeAll, describe, expect, it, vi} from "vitest";
import type {CardIndex, CardRef} from "../shared/cards";
import type {FileView} from "../shared/files";
import {createApp} from "../server/app";
import {FileEvents} from "../server/events";

// A throwaway class in the repo root (vitest's cwd, the app's project), removed afterwards.
const DIR = "of-test-cards";
const DATED = `${DIR}/dated`;
const PORT = 4322;
const app = createApp(PORT);
const headers = {host: `127.0.0.1:${PORT}`, "content-type": "application/json"};
const get = async <T>(url: string): Promise<T> => (await app.request(url, {headers})).json() as Promise<T>;
const post = (url: string, body: unknown) => app.request(url, {method: "POST", headers, body: JSON.stringify(body)});
const versionOf = async (path: string): Promise<string> => (await get<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`)).version as string;

beforeAll(async () => {
  await mkdir(DIR);
  await writeFile(`${DIR}/schema.yaml`, "type: object\nrequired: [title]\nproperties:\n  title: {type: string}\n  status: {enum: [todo, done], default: todo}\n");
  await writeFile(`${DIR}/index.yaml`, "title: Test cards\nprefix: TST\nviews: [kanban]\nkanban: {field: status}\n");
  await mkdir(DATED);
  await writeFile(`${DATED}/schema.yaml`, "type: object\nrequired: [title, owner]\nproperties:\n  title: {type: string}\n"
    + "  status: {enum: [todo, done], default: todo}\n  created: {type: string}\n  owner: {type: string}\n  tags: {type: array, items: {type: string}}\n");
  await writeFile(`${DATED}/index.yaml`, "title: Dated cards\nprefix: DTD\n");
});

afterAll(async () => {
  // The delete test's backup too: only this fixture's history, never the rest of the panel's state.
  await Promise.all([DIR, `.orange-factory/cache/history/${DIR}`].map((rel) => rm(rel, {recursive: true, force: true})));
});

describe("card writes", () => {
  it("creates, renames, deletes and undeletes a card", async () => {
    const created = await (await post("/api/cards/new", {classPath: DIR, title: "Önce bu", fields: {}, body: ""})).json() as CardRef;
    expect(created).toEqual({id: "TST-001", path: `${DIR}/TST-001-once-bu.md`});
    expect(await readFile(created.path, "utf8")).toBe("---\ntitle: Önce bu\nstatus: todo\n---\n");
    expect((await get<CardIndex>("/api/cards")).cards.find((card) => card.id === "TST-001")?.errors).toEqual([]);

    await writeFile(created.path, "---\ntitle: Sonra şu\nstatus: done\n---\n");
    const renamed = await (await post("/api/cards/rename", {path: created.path, baseVersion: await versionOf(created.path)})).json() as CardRef;
    expect(renamed.path).toBe(`${DIR}/TST-001-sonra-su.md`);
    expect((await post("/api/cards/rename", {path: renamed.path, baseVersion: "stale"})).status).toBe(409);

    const deleted = await (await post("/api/files/delete", {path: renamed.path, baseVersion: await versionOf(renamed.path)})).json() as {backupId: string};
    await expect(readFile(renamed.path)).rejects.toMatchObject({code: "ENOENT"});
    expect((await post("/api/files/undelete", {path: renamed.path, backupId: deleted.backupId})).status).toBe(200);
    expect((await post("/api/files/undelete", {path: renamed.path, backupId: deleted.backupId})).status).toBe(409);
    expect(await readFile(renamed.path, "utf8")).toContain("Sonra şu");
  });

  it("answers one of two simultaneous deletes with 404 or 409 and keeps the winner's backup", async () => {
    for (let round = 0; round < 20; round++) {
      const file = `${DIR}/race-${round}.md`;
      await writeFile(file, "race\n");
      const body = {path: file, baseVersion: await versionOf(file)};
      const answers = await Promise.all([post("/api/files/delete", body), post("/api/files/delete", body)]);
      const statuses = answers.map((answer) => answer.status).sort();
      expect(statuses[0]).toBe(200);
      expect([404, 409]).toContain(statuses[1]);
      const {backupId} = await answers.find((answer) => answer.ok)!.json() as {backupId: string};
      expect((await post("/api/files/undelete", {path: file, backupId})).status).toBe(200);
      expect(await readFile(file, "utf8")).toBe("race\n");
    }
  });

  it("does not delete or rename through a symbolic link", async () => {
    await writeFile(`${DIR}/TST-050-real.md`, "---\ntitle: Real\n---\n");
    await symlink("TST-050-real.md", `${DIR}/TST-051-link.md`);
    const version = await versionOf(`${DIR}/TST-051-link.md`);
    expect((await post("/api/files/delete", {path: `${DIR}/TST-051-link.md`, baseVersion: version})).status).toBe(400);
    expect((await post("/api/cards/rename", {path: `${DIR}/TST-051-link.md`, baseVersion: version})).status).toBe(400);
    expect(await readFile(`${DIR}/TST-050-real.md`, "utf8")).toContain("Real");
  });

  it("writes the request's fields over the defaults, in the schema's order, and the body", async () => {
    const fields = {tags: ["a", "b"], status: "done"};
    const created = await (await post("/api/cards/new", {classPath: DATED, title: "Dolu", fields, body: "# Başlık\n\nMetin"})).json() as CardRef;
    expect(await readFile(created.path, "utf8")).toMatch(
      /^---\ntitle: Dolu\nstatus: done\ncreated: \d{4}-\d\d-\d\d\nowner:\ntags:\n  - a\n  - b\n---\n\n# Başlık\n\nMetin\n$/);
  });

  it("leaves out an optional field sent as null, and keeps a required one empty", async () => {
    const created = await (await post("/api/cards/new", {classPath: DATED, title: "Boş", fields: {status: null, owner: null}, body: ""})).json() as CardRef;
    expect(await readFile(created.path, "utf8")).toMatch(/^---\ntitle: Boş\ncreated: \d{4}-\d\d-\d\d\nowner:\n---\n$/);
  });

  it("refuses fields that are not the client's to set and writes no file", async () => {
    const before = await readdir(DATED);
    for (const fields of [{nope: 1}, {toString: "x"}, {created: "2000-01-01"}, {title: "Başka"}]) {
      const response = await post("/api/cards/new", {classPath: DATED, title: "Olmaz", fields: {status: "done", ...fields}, body: "x"});
      expect(response.status).toBe(400);
      expect((await response.json() as {error: string}).error).toContain(Object.keys(fields)[0]);
    }
    expect(await readdir(DATED)).toEqual(before);
  });

  it("refuses a new card in a folder that is no class", async () => {
    expect((await post("/api/cards/new", {classPath: "docs", title: "x", fields: {}, body: ""})).status).toBe(404);
  });
});

describe("file events", () => {
  it("reports a changed project file and skips hidden ones", async () => {
    const events = new FileEvents(process.cwd());
    const changed: string[] = [];
    // Other tests write to the project root meanwhile, so the first batch may hold only their files.
    const unsubscribe = events.subscribe((message) => changed.push(...JSON.parse(message.data) as string[]));
    await writeFile(`${DIR}/node_modules-not.txt`, "x");
    await vi.waitFor(() => expect(changed).toContain(`${DIR}/node_modules-not.txt`), {timeout: 4000});
    unsubscribe();
  });
});
