import {describe, expect, it} from "vitest";
import {slugify} from "../shared/cards";
import {withBody, withFields} from "../shared/markdown";
import {buildIndex} from "../server/cards/build";
import {loadClass, newAjv} from "../server/cards/classes";

const SPEC_SCHEMA = "type: object\nrequired: [title, status]\nproperties:\n  title: {type: string}\n  status: {enum: [draft, done]}\n  feature: {type: string}\n";
const FEAT_SCHEMA = "type: object\nrequired: [title]\nproperties:\n  title: {type: string}\n";
const at = "2026-12-14T00:00:00.000Z";
const card = (path: string, text: string) => ({path, text, modifiedAt: at});

const index = buildIndex([
  {path: "docs/specs", schemaText: SPEC_SCHEMA, indexText: "title: Specs\nprefix: SPEC\nrelations: {feature: features}\n"},
  {path: "docs/features", schemaText: FEAT_SCHEMA, indexText: "title: Features\nprefix: FEAT\norder: 1\n"},
  {path: "docs/specs/drafts", schemaText: FEAT_SCHEMA, indexText: null},
], [
  card("docs/features/FEAT-001-login.md", "---\ntitle: Login\n---\nSee [[SPEC-001]].\n"),
  card("docs/specs/SPEC-001-flow.md", "---\ntitle: Flow\nstatus: done\nfeature: FEAT-001\n---\n`[[SPEC-404]]` is code, [[FEAT-001]] is not.\n"),
  card("docs/specs/auth/SPEC-002.md", "---\ntitle: Bad\nstatus: maybe\nfeature: SPEC-001\n---\n[[NOPE-1]]\n"),
  card("docs/specs/notes.md", "no id, not a card"),
  card("docs/specs/drafts/FEAT-009-x.md", "---\ntitle: In a nested class\n---\n"),
]);
const byId = new Map(index.cards.map((c) => [c.id, c]));

describe("buildIndex", () => {
  it("orders classes by order, then title (path when broken), and keeps a broken class", () => {
    expect(index.classes.map((c) => [c.path, c.error === null])).toEqual([["docs/features", true], ["docs/specs/drafts", false], ["docs/specs", true]]);
    expect(index.classes[2].settings?.relations).toEqual({feature: "docs/features"});
  });

  it("keeps only id-named markdown files, each in its nearest class and group", () => {
    expect([...byId.keys()].sort()).toEqual(["FEAT-001", "FEAT-009", "SPEC-001", "SPEC-002"]);
    expect(byId.get("FEAT-009")?.classPath).toBe("docs/specs/drafts");
    expect(byId.get("SPEC-002")).toMatchObject({classPath: "docs/specs", group: "auth", slug: ""});
  });

  it("validates schema, relation targets and wiki-links outside code", () => {
    expect(byId.get("SPEC-001")?.errors).toEqual([]);
    expect(byId.get("SPEC-001")?.links).toEqual(["FEAT-001"]);
    expect(byId.get("SPEC-002")?.errors).toEqual(["/status must be equal to one of the allowed values", "feature: SPEC-001 is not in docs/features", "[[NOPE-1]] does not exist"]);
  });

  it("marks every file of a duplicated id, and ignores ids in ~~~ fences", () => {
    const twins = buildIndex([{path: "c", schemaText: FEAT_SCHEMA, indexText: "title: C\nprefix: C\n"}], [
      card("c/C-001-a.md", "---\ntitle: A\n---\n~~~\n[[C-404]]\n~~~\n"),
      card("c/C-001-b.md", "---\ntitle: B\n---\n"),
    ]);
    expect(twins.cards.map((c) => c.errors)).toEqual([["id C-001 is also used by c/C-001-b.md"], ["id C-001 is also used by c/C-001-a.md"]]);
  });

  it("reads index.yaml's badge and reports one outside the schema's enum", () => {
    const [good, typo, free] = buildIndex(["status, values: [done]", "status, values: [dnoe, done]", "feature, values: [x]"].map((badge, i) => (
      {path: `b${i}`, schemaText: SPEC_SCHEMA, indexText: `title: B${i}\nprefix: B\nbadge: {field: ${badge}}\n`})), []).classes;
    expect(good.settings?.badge).toEqual({field: "status", values: ["done"]});
    expect(typo.error).toBe('index.yaml: badge.values "dnoe" not in the enum of "status" (draft, done)');
    expect(free.error).toBe('index.yaml: badge.field "feature" is not an enum field of schema.yaml');
  });
});

describe("frontmatter edits", () => {
  it("sets and removes fields keeping comments and body", () => {
    const text = "---\ntitle: A # keep me\nstatus: draft\n---\nbody\n";
    expect(withFields(text, {status: "done", title: undefined})).toBe("---\nstatus: done\n---\nbody\n");
    expect(withFields(text, {status: "done"})).toBe("---\ntitle: A # keep me\nstatus: done\n---\nbody\n");
    expect(withBody(text, "new\n")).toBe("---\ntitle: A # keep me\nstatus: draft\n---\nnew\n");
    // A file may end at the closing "---": the body must not run into it.
    expect(withBody("---\nid: A-1\n---", "Hello\n")).toBe("---\nid: A-1\n---\nHello\n");
    expect(withBody("---\nid: A-1\n---", "")).toBe("---\nid: A-1\n---");
  });

  it("leaves untouched fields as written: long lines, flow lists", () => {
    const long = `title: ${"word ".repeat(30).trim()}`;
    const text = `---\n${long}\ntags: [a, b]\nstatus: draft\n---\n`;
    expect(withFields(text, {status: "done"})).toBe(`---\n${long}\ntags: [a, b]\nstatus: done\n---\n`);
  });

  it("keeps the line endings of a CRLF card", () => {
    expect(withFields("---\r\ntitle: a # keep\r\ntags:\r\n  - x\r\n---\r\nhi\r\n", {title: "b", note: "1\n2"}))
      .toBe("---\r\ntitle: b # keep\r\ntags:\r\n  - x\r\nnote: |-\r\n  1\r\n  2\r\n---\r\nhi\r\n");
    expect(withFields("hi\r\n", {title: "b"})).toBe("---\r\ntitle: b\r\n---\r\nhi\r\n");
  });

  it("slugifies Turkish titles", () => {
    expect(slugify("Giriş akışı: İlk adım ÇÖĞÜŞ")).toBe("giris-akisi-ilk-adim-cogus");
  });
});

describe("loadClass unknown index.yaml keys", () => {
  const load = (indexText: string) => loadClass(newAjv(), {path: "docs/x", schemaText: SPEC_SCHEMA, indexText});

  it("ignores keys a newer version wrote (top level and nested) with a warning", () => {
    const loaded = load("title: X\nprefix: X\nfuture: 1\nbadge: {field: status, values: [done], extra: 2}\n");
    expect(loaded.error).toBeNull();
    expect(loaded.warnings).toEqual(expect.arrayContaining([expect.stringContaining('"future"'), expect.stringContaining('"badge.extra"')]));
  });

  it("still fails on a real mistake, even beside an unknown key", () => {
    expect(load("title: X\nprefix: lower\nfuture: 1\n").error).toMatch(/prefix/);
  });

  it("has no warnings for a known file", () => {
    expect(load("title: X\nprefix: X\n").warnings).toEqual([]);
  });
});
