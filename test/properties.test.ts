import {describe, expect, it} from "vitest";
import {splitMarkdown, withFields} from "../shared/markdown";
import {fileText, hasRows, openedFile, propertyOf, valuesOf, withChange} from "../web/src/files/properties";

/** Property rows and body edited in turn over one file (JOB-088). */

const CARD = "---\n# top\ntitle: 'A' # keep me\ntags: [a, b] # list\n\nstatus: draft\n---\n\nBody\n";
const withBody = (text: string, body: string): string => fileText({...openedFile(text), body});

describe("properties and body of an open file", () => {
  it.each([CARD, "Body\n", "", "---\na: 1\n---", "---\r\na: 1\r\n---\r\nBody\r\n", "---\na: [\n---\nBody\n", "---\n- a\n---\nBody\n", "---\n{}\n---\nBody\n",
    "---\n\nText\n", "---\na: 1\n---\n---\nx: 1\n---\nBody\n"])("are the same bytes untouched: %j", (text) => {
    expect(fileText(openedFile(text))).toBe(text);
  });

  it("keep the frontmatter's bytes when only the body changes", () => {
    expect(withBody(CARD, "New\n")).toBe(CARD.replace("\nBody", "New"));
    expect(withBody("---\na: [\n---\nBody\n", "New\n")).toBe("---\na: [\n---\nNew\n");
  });

  it("both reach the file, in either order", () => {
    const expected = CARD.replace("draft", "done").replace("\nBody", "New");
    expect(fileText({...withChange(openedFile(CARD), "status", "done"), body: "New\n"})).toBe(expected);
    expect(fileText(withChange({...openedFile(CARD), body: "New\n"}, "status", "done"))).toBe(expected);
  });

  it("put a field emptied and filled again back in its place, and drop a change taken back", () => {
    const emptied = withChange(openedFile(CARD), "title", undefined);
    expect(valuesOf(emptied)).toEqual({tags: ["a", "b"], status: "draft"});
    expect(fileText(withChange(emptied, "title", "B"))).toBe(CARD.replace("'A'", "'B'"));
    expect(fileText(withChange(emptied, "title", "A"))).toBe(CARD);
  });

  it("start a block with the first field and drop it with the last", () => {
    const added = withChange(openedFile("Body\n"), "x", "");
    expect(fileText(added)).toBe('---\nx: ""\n---\nBody\n');
    expect(fileText(withChange(added, "x", undefined))).toBe("Body\n");
    expect(fileText(withChange(openedFile("---\na: 1\n---\nBody\n"), "a", undefined))).toBe("Body\n");
  });

  it("keep CRLF line endings when a block starts or goes", () => {
    const added = withChange(openedFile("One.\r\nTwo.\r\n"), "a", "v");
    expect(fileText(added)).toBe("---\r\na: v\r\n---\r\nOne.\r\nTwo.\r\n");
    expect(fileText(withChange(added, "a", undefined))).toBe("One.\r\nTwo.\r\n");
    expect(fileText(withChange(openedFile("---\r\na: 1\r\n---\r\nOne.\r\n"), "a", undefined))).toBe("One.\r\n");
  });

  it("never let a body that begins with --- be read as the frontmatter", () => {
    const body = "---\nx: 1\n---\nBody\n";
    const removed = fileText(withChange(openedFile(`---\na: 1\n---\n${body}`), "a", undefined));
    expect(splitMarkdown(removed)).toMatchObject({frontmatter: {data: {}}, body});
    expect(fileText(withChange(openedFile("---\n\nText\n"), "a", 1))).toBe("---\na: 1\n---\n---\n\nText\n");
  });
});

describe("fields without a schema", () => {
  it.each([["a", "string"], [null, "string"], [5, "number"], [false, "boolean"], [["a"], "array"], [[], "array"], [[1, 2], "array"],
    [[true], "object"], [[1, "a"], "object"], [[" a"], "object"], [[{a: 1}], "object"]])("%j is edited as %s", (value, type) => {
    expect(propertyOf(value).type).toBe(type);
  });

  it.each([["a: [", false], ["- a", false], ["text", false], ["a: 1", true], ["# only a comment", true]])("%j has rows: %j", (raw, rows) => {
    expect(hasRows(splitMarkdown(`---\n${raw}\n---\n`).frontmatter)).toBe(rows);
  });
});

it("a changed list keeps its comments and its style", () => {
  expect(withFields(CARD, {tags: ["b", "c"]})).toBe(CARD.replace("[a, b]", "[b, c]"));
  expect(withFields("---\nt:\n  - a # one\n  - b\n---\n", {t: ["a", "c"]})).toBe("---\nt:\n  - a # one\n  - c\n---\n");
});

it("a repeated item takes its comment once", () => {
  expect(withFields("---\nt:\n  - a # one\n---\n", {t: ["a", "a"]})).toBe("---\nt:\n  - a # one\n  - a\n---\n");
});

it("a name that YAML does not read as a text is the same field", () => {
  expect(withFields("---\n2024: a # n\ntrue: b\nx: 1\n---\n", {2024: "c", true: undefined})).toBe("---\n2024: c # n\nx: 1\n---\n");
});

it("a field another one refers to is refused, not half removed", () => {
  expect(() => fileText(withChange(openedFile("---\na: &x p\nb: *x\n---\n"), "a", undefined))).toThrow("alias");
});

it("numbers of fields that do not change are written as they were, also past 2^53", () => {
  const kept = "id: 12345678901234567890 # n\nm: {id: 12345678901234567890}\n12345678901234567890: key\nids: [12345678901234567890, -9007199254740993]\nlong: 0.12345678901234567890\nv: 1.10\nhex: 0x1F\noct: 0o17\nexp: 1e3\nn: 42\n";
  expect(withFields(`---\n${kept}x: 1\n---\n`, {x: 2})).toBe(`---\n${kept}x: 2\n---\n`);
  expect(withFields("---\nid: 12345678901234567890\nids: [12345678901234567890, 2]\n---\n", {id: 7, ids: [12345678901234567890, 3]}))
    .toBe("---\nid: 7\nids: [12345678901234567890, 3]\n---\n");
});

it("a number set in place of another value is written as the new number", () => {
  expect(withFields("---\na:\nb: \"\"\nc: \"0b11\"\nd: \" 5 \"\ne: 1.5\n---\n", {a: 0, b: 0, c: 3, d: 5, e: 2}))
    .toBe("---\na: 0\nb: 0\nc: 3\nd: 5\ne: 2\n---\n");
});
