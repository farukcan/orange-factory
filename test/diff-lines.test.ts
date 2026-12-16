import {describe, expect, it} from "vitest";
import {diffRows, diffSides} from "../web/src/git/diff-lines";

const DIFF = [
  "diff --git a/src/a.ts b/src/a.ts",
  "index 1..2 100644",
  "--- a/src/a.ts",
  "+++ b/src/a.ts",
  "@@ -1,3 +1,3 @@",
  " /* start",
  "-old */",
  "+new */\r",
  " end",
  "diff --git a/my file.json b/my file.json",
  "@@ -1 +1 @@",
  "-1",
  "+2",
].join("\n");

describe("diffSides", () => {
  it("splits each hunk into old and new code, coloured row by row", () => {
    const rows = diffRows(DIFF);
    const [old, next, oldJson, newJson] = diffSides(rows);
    expect(old).toEqual({file: "b/src/a.ts", lines: ["/* start", "old */", "end"], rows: [null, 6, null]});
    expect(next).toEqual({file: "b/src/a.ts", lines: ["/* start", "new */", "end"], rows: [5, 7, 8]});
    expect(oldJson).toEqual({file: "file.json", lines: ["1"], rows: [11]});
    expect(newJson).toEqual({file: "file.json", lines: ["2"], rows: [12]});
    expect(rows[6]?.kind).toBe("del");
  });

  it("has no side without a hunk", () => {
    expect(diffSides(diffRows("diff --git a/x.png b/x.png\nBinary files differ"))).toEqual([]);
  });
});
