import {existsSync, readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";

const read = (file: string): string => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const prose = (file: string): string => read(file).replace(/^```[\s\S]*?^```/gm, "");
const headings = (file: string): string[] => prose(file).match(/^#{1,6} .+/gm) ?? [];
// GitHub's heading anchor: lower case, punctuation dropped, spaces to dashes.
const anchor = (heading: string): string =>
  heading.replace(/^#+ /, "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "").replaceAll(" ", "-");

describe("README.md and BENIOKU.md", () => {
  it("have the same heading levels in the same order", () => {
    const levels = (file: string): string[] => headings(file).map((heading) => heading.split(" ")[0]!);
    expect(levels("BENIOKU.md")).toEqual(levels("README.md"));
  });

  it.each(["README.md", "BENIOKU.md"])("%s has no broken relative link or anchor", (file) => {
    const broken = [...prose(file).matchAll(/\]\((?!https?:)([^)]+)\)/g)].map((match) => match[1]!).filter((link) => {
      const [target, hash] = link.split("#");
      if (!existsSync(new URL(`../${target || file}`, import.meta.url))) return true;
      return hash !== undefined && !headings(target || file).map(anchor).includes(hash);
    });
    expect(broken).toEqual([]);
  });
});
