import {describe, expect, it} from "vitest";
import {parseStatus} from "../server/git/status";

// The sidebar badge and the Git page both count `changes`: one entry per file, cut at 3000.
const records = (lines: string[]): string => lines.map((line) => `${line}\0`).join("");

describe("parseStatus change count", () => {
  it("counts a file changed both in the index and outside it once, and a rename once", () => {
    const status = parseStatus(records([
      "# branch.head main",
      "1 MM N... 100644 100644 100644 aaa bbb both.txt",
      "2 R. N... 100644 100644 100644 aaa bbb R100 new.txt", "old.txt",
      "? untracked.txt",
    ]));
    expect(status.changes.map((change) => change.path)).toEqual(["both.txt", "new.txt", "untracked.txt"]);
    expect(status.truncated).toBe(false);
  });

  it("marks a list cut at 3000, which the badge shows as 3000+", () => {
    const status = parseStatus(records(Array.from({length: 3001}, (_, index) => `? file-${index}`)));
    expect(status.changes).toHaveLength(3000);
    expect(status.truncated).toBe(true);
  });
});
