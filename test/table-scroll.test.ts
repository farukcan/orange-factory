import {readdirSync, readFileSync} from "node:fs";
import path from "node:path";
import {describe, expect, it} from "vitest";

// A bare .table pushes the page or dialog sideways on a narrow screen (JOB-140).
// .git-files is the one table that wraps its cells instead.
const SRC = path.resolve(import.meta.dirname, "../web/src");
const BARE = /(?<!<div className="table-scroll">\s*)<table className="table(?! git-files)/;

describe("panel tables", () => {
  it("scroll inside their own box", () => {
    const bare = readdirSync(SRC, {recursive: true, encoding: "utf8"})
      .filter((file) => file.endsWith(".tsx") && BARE.test(readFileSync(path.join(SRC, file), "utf8")));
    expect(bare).toEqual([]);
  });
});
