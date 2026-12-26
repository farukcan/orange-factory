import {readdirSync, readFileSync} from "node:fs";
import path from "node:path";
import {describe, expect, it} from "vitest";

const WEB = path.resolve(import.meta.dirname, "..", "web", "src");

describe("Monaco key bindings", () => {
  // Monaco needs a browser, so the source is checked: an addCommand binding holds in every editor on the page
  // and outlives its own, which once left ⌘S dead after a backup preview (JOB-130). Use addAction and dispose it.
  it("binds no key with addCommand", () => {
    const files = readdirSync(WEB, {recursive: true, encoding: "utf8"}).filter((file) => /\.tsx?$/.test(file));
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((file) => readFileSync(path.join(WEB, file), "utf8").includes(".addCommand("))).toEqual([]);
  });
});
