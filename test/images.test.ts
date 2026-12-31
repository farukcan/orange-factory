import {createHash} from "node:crypto";
import {access, mkdir, readdir, readFile, rm, symlink, writeFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {afterAll, beforeAll, describe, expect, it, vi} from "vitest";
import type {CardIndex, CardRef} from "../shared/cards";
import type {FileView, SaveFileResult} from "../shared/files";
import {createApp} from "../server/app";
import {backupFile} from "../server/files/history";

// Past 100 lines on purpose: every acceptance criterion of the one feature shares the fixture and helpers.
// A throwaway class in the repo root (vitest's cwd, the app's project), removed afterwards.
const DIR = "of-test-images";
const PORT = 4323;
const app = createApp(PORT);
const headers = {host: `127.0.0.1:${PORT}`, "content-type": "application/json"};
const send = (method: string, url: string, body: unknown) => app.request(url, {method, headers, body: JSON.stringify(body)});
const get = async <T>(url: string): Promise<T> => (await app.request(url, {headers})).json() as Promise<T>;
const view = (rel: string): Promise<FileView> => get<FileView>(`/api/files/file?path=${encodeURIComponent(rel)}`);
const save = async (rel: string, text: string) => send("PUT", "/api/files/file", {path: rel, text, baseVersion: (await view(rel)).version});

const bytesOf = (head: string): Buffer => Buffer.concat([Buffer.from(head, "latin1"), Buffer.from([1, 2, 3])]);
const PNG = bytesOf("\x89PNG\r\n\x1a\n");
const JPEG = bytesOf("\xff\xd8\xff");
const GIF = bytesOf("GIF89a");
const WEBP = bytesOf("RIFF\0\0\0\0WEBP");
const url = (type: string, bytes: Buffer): string => `data:image/${type};base64,${bytes.toString("base64")}`;
const nameOf = (bytes: Buffer, extension: string): string => `assets/${createHash("sha256").update(bytes).digest("hex").slice(0, 16)}.${extension}`;

const fresh = async (name: string, text: string): Promise<string> => {
  const rel = `${DIR}/${name}/a.md`;
  await mkdir(path.dirname(rel), {recursive: true});
  await writeFile(rel, text);
  return rel;
};
const assetsOf = (rel: string): Promise<string[]> => readdir(`${path.dirname(rel)}/assets`).catch(() => []);

beforeAll(async () => {
  await mkdir(DIR);
  await writeFile(`${DIR}/schema.yaml`, "type: object\nrequired: [title]\nproperties:\n  title: {type: string}\n  status: {enum: [todo, done], default: todo}\n");
  await writeFile(`${DIR}/index.yaml`, "title: Test images\nprefix: IMG\n");
});

afterAll(async () => {
  await Promise.all([DIR, `.orange-factory/cache/history/${DIR}`].map((rel) => rm(rel, {recursive: true, force: true})));
});

describe("base64 images on save", () => {
  it("writes each type to assets/ and keeps one file for the same content", async () => {
    const rel = await fresh("types", "");
    const text = `\uFEFF---\ntitle: x\n---\r\n![a](${url("png", PNG)}) [![b](${url("jpeg", JPEG)} "t")](x.md)\r\n\r\n`
      + `| c |\r\n|---|\r\n| ![c](<${url("webp", WEBP)}>) |\r\n\r\n![d][x] ![again](${url("png", PNG)})\r\n\r\n[x]: ${url("gif", GIF)}\r\n`;
    const expected = text.replaceAll(url("png", PNG), nameOf(PNG, "png")).replace(url("jpeg", JPEG), nameOf(JPEG, "jpg"))
      .replace(url("webp", WEBP), nameOf(WEBP, "webp")).replace(url("gif", GIF), nameOf(GIF, "gif"));
    const response = await save(rel, text);
    expect(response.status).toBe(200);
    const result = await response.json() as SaveFileResult;
    expect(result.text).toBe(expected);
    expect(await readFile(rel, "utf8")).toBe(expected);
    expect(result.version).toBe((await view(rel)).version);
    expect((await assetsOf(rel)).sort()).toEqual([[PNG, "png"], [JPEG, "jpg"], [GIF, "gif"], [WEBP, "webp"]]
      .map(([bytes, extension]) => path.basename(nameOf(bytes as Buffer, extension as string))).sort());
    expect(await readFile(`${path.dirname(rel)}/${nameOf(PNG, "png")}`)).toEqual(PNG);
    expect((await save(rel, `${expected}![e](${url("png", PNG)})\n`)).status).toBe(200);
    expect(await assetsOf(rel)).toHaveLength(4);
  });

  it("writes images of a .markdown file and of footnote definitions", async () => {
    const png = url("png", PNG);
    const text = `a[^1] b[^2]\n\n[^1]: ![a](${png})\n\n[^2]: text\n\n    ![b](${png})\n`;
    for (const name of ["a.markdown", "a.md"]) {
      const rel = `${DIR}/${name.replace(".", "-")}/${name}`;
      await mkdir(path.dirname(rel), {recursive: true});
      await writeFile(rel, "");
      expect((await save(rel, text)).status).toBe(200);
      expect(await readFile(rel, "utf8")).toBe(text.replaceAll(png, nameOf(PNG, "png")));
      expect(await assetsOf(rel)).toHaveLength(1);
    }
  });

  // Megabytes of base64 go through the parser: past vitest's 5 s when the whole suite runs.
  it("leaves everything else byte for byte", {timeout: 30_000}, async () => {
    const png = url("png", PNG);
    const big = url("png", Buffer.concat([PNG, Buffer.alloc(10 * 1024 * 1024)]));
    const text = `---\nimage: "![a](${png})"\n---\n\`![b](${png})\`\n\n\`\`\`md\n![c](${png})\n\`\`\`\n\n    ![d](${png})\n\n`
      + `<img src="${png}">\n\n![svg](data:image/svg+xml;base64,PHN2Zy8+) ![lie](${url("jpeg", PNG)}) ![broken](data:image/png;base64,iVBO=Rw) `
      + `![big](${big}) [link](${png}) data:image\n\nx[^1]\n\n[^1]: \`![e](${png})\`\n\n        ![f](${png})\n`;
    const rel = await fresh("others", "");
    expect((await save(rel, text)).status).toBe(200);
    expect(await readFile(rel, "utf8")).toBe(text);
    expect(await assetsOf(rel)).toEqual([]);
  });

  it("creates no card when an image cannot be written", async () => {
    await writeFile(`${DIR}/assets`, "a file where the folder should be");
    const before = await readdir(DIR);
    const response = await send("POST", "/api/cards/new", {classPath: DIR, title: "Lost", fields: {}, body: `![a](${url("png", PNG)})`});
    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(await readdir(DIR)).toEqual(before);
    await rm(`${DIR}/assets`);
  });

  it("writes nothing on a version conflict, and leaves the markdown when an image cannot be written", async () => {
    const text = `![a](${url("png", PNG)})\n`;
    const rel = await fresh("conflict", "old\n");
    expect((await send("PUT", "/api/files/file", {path: rel, text, baseVersion: "stale"})).status).toBe(409);
    expect(await assetsOf(rel)).toEqual([]);

    await writeFile(`${path.dirname(rel)}/assets`, "a file where the folder should be");
    expect((await save(rel, text)).status).toBeGreaterThanOrEqual(400);
    expect(await readFile(rel, "utf8")).toBe("old\n");

    const outside = path.join(os.tmpdir(), `of-test-images-${process.pid}`);
    await mkdir(outside);
    const linked = await fresh("linked", "old\n");
    await symlink(outside, `${path.dirname(linked)}/assets`);
    expect((await save(linked, text)).status).toBe(403);
    expect(await readdir(outside)).toEqual([]);
    expect(await readFile(linked, "utf8")).toBe("old\n");
    await rm(outside, {recursive: true});
  });

  it("refuses a save when the file changes on disk while the images are being written", {timeout: 30_000}, async () => {
    const rel = await fresh("late", "old\n");
    const saving = save(rel, `![a](${url("png", Buffer.concat([PNG, Buffer.alloc(9 * 1024 * 1024)]))})\n`);
    // assets/ appears once the first version check has passed, before the image is in it.
    const assets = `${path.dirname(rel)}/assets`;
    const appeared = async (): Promise<boolean> => access(assets).then(() => true, () => false);
    for (let tries = 0; tries < 20_000 && !await appeared(); tries += 1) {
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    await writeFile(rel, "from outside\n");
    const response = await saving;
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({reason: "changed_on_disk", currentVersion: (await view(rel)).version});
    expect(await readFile(rel, "utf8")).toBe("from outside\n");
  });

  it("gives one of two simultaneous saves from the same version a conflict", async () => {
    const rel = await fresh("twice", "old\n");
    const {version} = await view(rel);
    const texts = ["first\n", "second\n"];
    const responses = await Promise.all(texts.map((text) => send("PUT", "/api/files/file", {path: rel, text, baseVersion: version})));
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    expect(await readFile(rel, "utf8")).toBe(texts[responses.findIndex((response) => response.status === 200)]);
  });

  // A save that leaves the content as it is keeps the version, so the next one in turn backs up too.
  it("answers no 500 when one of two simultaneous saves leaves the content as it is", async () => {
    const statuses: number[] = [];
    for (let round = 0; round < 20; round += 1) {
      const rel = await fresh(`same-${round}`, "old\n");
      const {version} = await view(rel);
      const responses = await Promise.all(["old\n", "new\n"].map((text) => send("PUT", "/api/files/file", {path: rel, text, baseVersion: version})));
      statuses.push(...responses.map((response) => response.status));
    }
    expect(statuses.filter((status) => status >= 500)).toEqual([]);
  });

  // The clock stands still, so the collision happens on every run (the test above needs luck).
  it("gives backups taken in the same millisecond their own ids", async () => {
    const rel = await fresh("same-ms", "old\n");
    vi.useFakeTimers({toFake: ["Date"], now: new Date("2026-01-02T03:04:05.999Z")});
    try {
      expect([await backupFile(rel, rel), await backupFile(rel, rel)]).toEqual(["2026-01-02T03-04-05-999Z", "2026-01-02T03-04-06-000Z"]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("converts a new card, but not a field write or a restore", async () => {
    const png = url("png", PNG);
    const created = await (await send("POST", "/api/cards/new", {classPath: DIR, title: "Shot", fields: {}, body: `![a](${png})`})).json() as CardRef;
    expect(await readFile(created.path, "utf8")).toContain(`![a](${nameOf(PNG, "png")})`);
    expect((await get<CardIndex>("/api/cards")).cards.filter((card) => card.path.startsWith(`${DIR}/`)).flatMap((card) => card.errors)).toEqual([]);

    const old = `---\ntitle: Old\nstatus: todo\n---\n![a](${png})\n`;
    await writeFile(created.path, old);
    const moved = old.replace("todo", "done");
    expect((await send("PUT", "/api/files/field", {path: created.path, text: moved, baseVersion: (await view(created.path)).version})).status).toBe(200);
    expect(await readFile(created.path, "utf8")).toBe(moved);

    const {backupId} = await (await save(created.path, "new\n")).json() as SaveFileResult;
    expect((await send("POST", "/api/files/restore", {path: created.path, backupId, baseVersion: (await view(created.path)).version})).status).toBe(200);
    expect(await readFile(created.path, "utf8")).toBe(moved);
  });
});
