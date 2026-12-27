import {expect, test} from "vitest";
import {splitMarkdown} from "../shared/markdown";
import {peekDoc} from "../web/src/files/preview/peek-doc";

test("the frontmatter's title wins and the heading stays in the body", () => {
  expect(peekDoc("a/b.md", "---\ntitle: T\n---\n# H\ntext")).toEqual({title: "T", body: "\n# H\ntext"});
});

test("else the opening heading is the title, not repeated in the body", () => {
  expect(peekDoc("a/b.md", "\n# H\r\ntext")).toEqual({title: "H", body: "\ntext"});
});

test("else the file's name", () => {
  expect(peekDoc("a/b.md", "text\n# later")).toEqual({title: "b.md", body: "\ntext\n# later"});
});

test("a rule opening the body is not read as frontmatter again", () => {
  for (const text of ["# H\n---\nkey: kept\n---\n", "---\ntitle: T\n---\n---\nkey: kept\n---\n"]) {
    expect(splitMarkdown(peekDoc("a.md", text).body).frontmatter).toEqual({kind: "none"});
  }
});

test("only the first lines of a long file, and of a long line", () => {
  expect(peekDoc("a.md", "line\n".repeat(100_000)).body).toBe(`\n${"line\n".repeat(29)}line`);
  expect(peekDoc("a.md", "x".repeat(1_000_000)).body).toHaveLength(4001);
});
