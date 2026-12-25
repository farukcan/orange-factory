import {mkdir, mkdtemp, rm, writeFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {ownPanels, registerPanel, runningPanels} from "../server/panels";

// A folder of its own: nothing here touches ~/.orange-factory, and no port is opened.
let dir = "";

beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "of-panels-"));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(dir, {recursive: true, force: true});
});

// What answers on each port; a port not named refuses the connection.
const fetcher = (roots: Record<string, string>): typeof fetch => async (input) => {
  const url = new URL(String(input));
  if (url.hostname !== "127.0.0.1" || url.pathname !== "/api/project" || !(url.port in roots)) {
    throw new TypeError("fetch failed");
  }
  return Response.json({name: "x", root: roots[url.port]});
};

describe("panel registry", () => {
  it("lists the other panels that answer with their own root", async () => {
    await registerPanel(dir, {name: "beta", root: "/p/beta", port: 4400});
    await registerPanel(dir, {name: "alpha", root: "/p/alpha", port: 4500});
    await registerPanel(dir, {name: "self", root: "/p/self", port: 4600});
    const found = await runningPanels(dir, "/p/self", fetcher({4400: "/p/beta", 4500: "/p/alpha", 4600: "/p/self"}));
    expect(found).toEqual([
      {name: "alpha", root: "/p/alpha", port: 4500},
      {name: "beta", root: "/p/beta", port: 4400},
    ]);
  });

  it("leaves out a dead panel and a port another project took", async () => {
    await registerPanel(dir, {name: "dead", root: "/p/dead", port: 4400});
    await registerPanel(dir, {name: "moved", root: "/p/moved", port: 4500});
    expect(await runningPanels(dir, "/p/self", fetcher({4500: "/p/other"}))).toEqual([]);
  });

  it("reports corrupt and unreadable entries and still lists the rest", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await registerPanel(dir, {name: "good", root: "/p/good", port: 4400});
    await writeFile(path.join(dir, "half.json"), "{");
    await writeFile(path.join(dir, "range.json"), JSON.stringify({name: "a", root: "/p/a", port: 70000}));
    await writeFile(path.join(dir, "text.json"), JSON.stringify({name: "b", root: "/p/b", port: "4400@evil.test"}));
    await mkdir(path.join(dir, "folder.json"));
    await writeFile(path.join(dir, "folder.json.1.tmp"), "{");
    const found = await runningPanels(dir, "/p/self", fetcher({4400: "/p/good"}));
    expect(found.map((panel) => panel.name)).toEqual(["good"]);
    expect(warn).toHaveBeenCalledTimes(4);
  });

  it("is empty before any panel wrote one, and a panel's dead old port does not matter", async () => {
    expect(await runningPanels(path.join(dir, "none"), "/p/self", fetcher({}))).toEqual([]);
    await registerPanel(dir, {name: "a", root: "/p/a", port: 4400});
    await registerPanel(dir, {name: "a", root: "/p/a", port: 4401});
    expect((await runningPanels(dir, "/p/self", fetcher({4401: "/p/a"}))).map((panel) => panel.port)).toEqual([4401]);
  });

  it("lists a project with two panels once, and still lists it when either closes", async () => {
    await registerPanel(dir, {name: "a", root: "/p/a", port: 4400});
    await registerPanel(dir, {name: "a", root: "/p/a", port: 4401});
    const ports = async (roots: Record<string, string>): Promise<number[]> =>
      (await runningPanels(dir, "/p/self", fetcher(roots))).map((panel) => panel.port);
    expect(await ports({4400: "/p/a", 4401: "/p/a"})).toEqual([4400]);
    expect(await ports({4400: "/p/a"})).toEqual([4400]);
    expect(await ports({4401: "/p/a"})).toEqual([4401]);
  });

  it("finds the project's own panels, and tells one it may not ask from one that is closed", async () => {
    for (const port of [4401, 4400, 4402]) {
      await registerPanel(dir, {name: "self", root: "/p/self", port});
    }
    await registerPanel(dir, {name: "other", root: "/p/other", port: 4500});
    const open = await ownPanels(dir, "/p/self", fetcher({4400: "/p/self", 4401: "/p/self", 4402: "/p/other", 4500: "/p/other"}));
    expect(open).toEqual({open: [4400, 4401].map((port) => ({name: "self", root: "/p/self", port})), unreachable: []});
    const failing = (error: Error): typeof fetch => async () => { throw error; };
    const refused = Object.assign(new TypeError("fetch failed"), {cause: {code: "ECONNREFUSED"}});
    expect(await ownPanels(dir, "/p/self", failing(refused))).toEqual({open: [], unreachable: []});
    const forbidden = Object.assign(new TypeError("fetch failed"), {cause: {code: "EPERM"}});
    expect((await ownPanels(dir, "/p/self", failing(forbidden))).unreachable).toEqual(["port 4400: EPERM", "port 4401: EPERM", "port 4402: EPERM"]);
    expect((await ownPanels(dir, "/p/self", failing(new DOMException("late", "TimeoutError")))).unreachable[0]).toBe("port 4400: no answer in 1000 ms");
  });
});
