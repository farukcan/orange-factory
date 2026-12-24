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
