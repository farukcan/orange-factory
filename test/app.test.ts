import {rm, symlink, writeFile} from "node:fs/promises";
import {afterAll, beforeAll, describe, expect, it} from "vitest";
import {createApp} from "../server/app";

// The app serves process.cwd(): vitest runs from the repo root, so fixtures are made there and removed.
const PORT = 4321;
const HOST = {host: `127.0.0.1:${PORT}`};
const app = createApp(PORT);
const FIXTURES = ["of-test-a&b.txt", "of-test-save.txt", "of-test-link", "of-test-sound.wav"];

beforeAll(async () => {
  await writeFile("of-test-a&b.txt", "amp");
  await writeFile("of-test-save.txt", "one");
  await writeFile("of-test-sound.wav", "RIFF");
  await symlink("node_modules", "of-test-link");
});

afterAll(async () => {
  await Promise.all(FIXTURES.map((rel) => rm(rel, {recursive: true, force: true})));
});

describe("session search routes", () => {
  it("refuse a query too short or too long and a window without an event", async () => {
    const get = (url: string): Promise<Response> => app.request(url, {headers: HOST});
    expect((await get("/api/sessions/search?q=%20a%20")).status).toBe(400);
    expect((await get(`/api/sessions/search?q=${"x".repeat(201)}`)).status).toBe(400);
    expect((await get("/api/sessions/11111111-2222-3333-4444-555555555555/window")).status).toBe(400);
  });
});

describe("request guard", () => {
  it("refuses another host name", async () => {
    expect((await app.request("/api/project", {headers: {host: "evil.test"}})).status).toBe(403);
  });

  it("refuses reads a browser marks as cross-site or same-site", async () => {
    for (const site of ["cross-site", "same-site"]) {
      expect((await app.request("/files/README.md", {headers: {...HOST, "sec-fetch-site": site}})).status).toBe(403);
    }
  });

  it("lets another local panel open the page, and nothing else", async () => {
    const open = {"sec-fetch-site": "same-site", "sec-fetch-mode": "navigate", "sec-fetch-dest": "document"};
    const status = async (url: string, method: string, headers: Record<string, string>): Promise<number> =>
      (await app.request(url, {method, headers: {...HOST, ...headers}})).status;
    // Not 403: whether the built page is there to serve is not the guard's business.
    expect(await status("/", "GET", open)).not.toBe(403);
    expect(await Promise.all([
      status("/api/project", "GET", open),
      status("/api/panels", "GET", open),
      status("/files/README.md", "GET", open),
      status("/", "POST", open),
      status("/", "HEAD", open),
      status("/", "GET", {...open, "sec-fetch-dest": "iframe"}),
      status("/", "GET", {...open, "sec-fetch-mode": "no-cors"}),
      status("/", "GET", {...open, "sec-fetch-site": "cross-site"}),
      status("/", "GET", {"sec-fetch-site": "same-site"}),
    ])).toEqual(Array(9).fill(403));
  });

  it("sends the page from localhost to 127.0.0.1, and keeps answering its API there", async () => {
    const headers = {host: `localhost:${PORT}`};
    const page = await app.request("/", {headers});
    expect([page.status, page.headers.get("location")]).toEqual([302, `http://127.0.0.1:${PORT}/`]);
    expect((await app.request("/api/project", {headers})).status).toBe(200);
  });

  it("answers another panel's liveness probe (server/panels.ts)", async () => {
    // What Node's fetch puts on such a request: a Host and Sec-Fetch-Mode, no Sec-Fetch-Site or Origin.
    expect((await app.request("/api/project", {headers: {...HOST, "sec-fetch-mode": "cors"}})).status).toBe(200);
  });

  it("refuses a cross-origin write and a non-JSON write", async () => {
    const body = JSON.stringify({path: "of-test-save.txt", text: "x", baseVersion: "x"});
    const foreign = await app.request("/api/files/file", {method: "PUT", body, headers: {...HOST, origin: "http://evil.test", "content-type": "application/json"}});
    const form = await app.request("/api/files/file", {method: "PUT", body, headers: {...HOST, "content-type": "text/plain"}});
    expect([foreign.status, form.status]).toEqual([403, 415]);
  });

  it("guards the card and delete routes the same way", async () => {
    for (const url of ["/api/files/delete", "/api/files/undelete", "/api/cards/new", "/api/cards/rename"]) {
      const body = JSON.stringify({path: "of-test-save.txt", baseVersion: "x", backupId: "x", classPath: "docs", title: "x"});
      const foreign = await app.request(url, {method: "POST", body, headers: {...HOST, origin: "http://evil.test", "content-type": "application/json"}});
      const form = await app.request(url, {method: "POST", body, headers: {...HOST, "content-type": "text/plain"}});
      expect([url, foreign.status, form.status]).toEqual([url, 403, 415]);
    }
    expect((await app.request("/api/events", {headers: {...HOST, "sec-fetch-site": "cross-site"}})).status).toBe(403);
  });
});

describe("/files", () => {
  it("serves a project file sandboxed", async () => {
    const response = await app.request("/files/README.md", {headers: HOST});
    expect(response.status).toBe(200);
    expect(response.headers.get("content-security-policy")).toBe("sandbox");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("serves media hono has no type for with its type, so the browser plays it", async () => {
    expect((await app.request("/files/of-test-sound.wav", {headers: HOST})).headers.get("content-type")).toBe("audio/wav");
  });

  it("serves a name with reserved characters from its encoded URL", async () => {
    const response = await app.request("/files/of-test-a%26b.txt", {headers: HOST});
    expect([response.status, await response.text()]).toEqual([200, "amp"]);
  });

  it("refuses a link into a hidden folder, a case variant of the cache, and bad encoding", async () => {
    const statuses = await Promise.all(["/files/of-test-link/hono/package.json", "/files/.ORANGE-FACTORY/cache/x", "/files/%E0%A4%A"]
      .map(async (url) => (await app.request(url, {headers: HOST})).status));
    expect(statuses).toEqual([403, 403, 400]);
  });
});

describe("save", () => {
  it("refuses a save from a stale version with 409", async () => {
    const body = JSON.stringify({path: "of-test-save.txt", text: "two", baseVersion: "stale"});
    const response = await app.request("/api/files/file", {method: "PUT", body, headers: {...HOST, "content-type": "application/json"}});
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({reason: "changed_on_disk"});
  });
});
