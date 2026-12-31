import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import type {CrepeBuilder} from "@milkdown/crepe/builder";
import {commandsCtx, editorStateCtx, parserCtx, remarkCtx} from "@milkdown/kit/core";
import {toggleInlineCodeCommand} from "@milkdown/kit/preset/commonmark";
import type {Node} from "@milkdown/kit/prose/model";
import {EditorState, TextSelection, type Transaction} from "@milkdown/kit/prose/state";
import type {EditorView} from "@milkdown/kit/prose/view";
import type {Nodes} from "mdast";
import {fromMarkdown} from "mdast-util-from-markdown";
import {afterEach, describe, expect, it} from "vitest";
import {eolOf, splitMarkdown, withBody} from "../shared/markdown";
import {visualBuilder, type BuilderOptions} from "../web/src/files/visual/builder";
import {cardAt, cardLinksKey} from "../web/src/files/visual/card-links";
import {bodyParts, joinedBody, unescaped} from "../web/src/files/visual/markdown-syntax";

/** The visual editor's round trip (SPEC-005), on the project's own docs and on syntax they do not use. */

const DOCS = join(import.meta.dirname, "../docs");
const docs = readdirSync(DOCS, {recursive: true, encoding: "utf8"}).filter((path) => path.endsWith(".md"))
  .map((path): [string, string] => [path, splitMarkdown(readFileSync(join(DOCS, path), "utf8")).body]);

const SAMPLES: [string, string][] = Object.entries({
  footnote: "Text[^1] and more.\n\n[^1]: The note.\n",
  html: "<details>\n<summary>Sum</summary>\n\nInside\n\n</details>\n\nA <b>bold</b> word.\n",
  comment: "<!-- keep me -->\n\nText <!-- inline --> here.\n",
  codeMeta: "```ts title=\"a.ts\" {1,3}\nconst a = 1;\n```\n\nText\n",
  referenceLink: "Intro\n\nSee [the docs][d] and [d].\n\n[d]: https://example.com \"Docs\"\n[unused]: https://example.com/u\n\nStill [d].\n",
  alert: "> [!NOTE]\n> Mind [[SPEC-005]].\n\nText\n",
  cards: "# On [[SPEC-1]]\n\n- [ ] [[JOB-2]]: do\n- [x] **[[JOB-3]]** and [see [[JOB-4]] now](https://example.com)\n\n| a | b |\n|---|:-:|\n| [[A-1]] | c |\n",
  media: "![](/a/b.png)\n\n![alt|0.75](../clip.mp4 \"T\")\n\nIn ![x](s.mp3) line.\n",
  cardsInAttributes: "T ![See [[JOB-1]]](a.png) end\n\n[a](b \"[[JOB-1]]\") c\n",
  math: "Price $a_b$ and ::: note\n\n$$\nx^2\n$$\n",
  mathEscapes: "$\\{x\\}$ text\n\n- [ ] do $\\{a\\_b\\}_1$, \\$5 \\*no\\*\n\n> $$\n> \\{a\\} & \\|b\\| \\\\\n> c \\, d\n> $$ & www.example.com\n\n| $\\{x\\}$ | $\\|b\\|$ |\n|---|---|\n| [$\\%$](u) | **$\\{$** |\n",
  blankLines: "\n\n  \nOnly one block\n\n\n",
  crlf: "# Title\r\n\r\nText [[A-1]]\r\n\r\n* a\r\n* b\r\n",
  noFinalNewline: "- a\n- b",
  lineBreaks: "a\n\n<br />\n\nb<br>c  \nd\\\ne\n",
  empty: "",
});

let open: CrepeBuilder | null = null;

afterEach(async () => {
  await open?.destroy();
  open = null;
});

/** The editor without a view: node has no DOM, so its root is never touched. */
const opened = async (core: string): Promise<CrepeBuilder> => {
  open = visualBuilder({root: {} as BuilderOptions["root"], path: "docs/a.md", markdown: core, labelledBy: "x", locale: {}, mediaOff: String, mermaidFailed: String, menuLabel: () => "x",
    cardLinks: {hint: () => "hint", onOpen: () => undefined},
    images: {choose: () => "Choose", unnamed: () => "x", refused: String, report: () => undefined}});
  open.editor.enableView(false);
  await open.create();
  return open;
};

/** Where the last text of each top-level block ends; blocks without text (images, HTML) have none. */
const textEnds = (doc: Node): number[] => {
  const ends: number[] = [];
  doc.forEach((block, offset) => {
    let end = -1;
    block.descendants((node, pos) => {
      end = node.isText ? offset + 1 + pos + node.nodeSize : end;
    });
    if (end !== -1) {
      ends.push(end);
    }
  });
  return ends;
};

/** What a document says: every block, mark and attribute, but for the list marker and the empty last paragraph. */
const meaning = (doc: Node): string => {
  const blocks = doc.children.filter((block, index) => index < doc.childCount - 1 || block.type.name !== "paragraph" || block.childCount > 0);
  return JSON.stringify(blocks, (key, value: unknown) => key === "marker" ? undefined : value);
};

/** The part of `before` that is not the same in `after`, as offsets. */
const changedSpan = (before: string, after: string): [number, number] => {
  const shorter = Math.min(before.length, after.length);
  let from = 0;
  while (from < shorter && before[from] === after[from]) {
    from += 1;
  }
  let end = 0;
  while (end < shorter - from && before[before.length - 1 - end] === after[after.length - 1 - end]) {
    end += 1;
  }
  return [from, before.length - end];
};

const cases = [...SAMPLES, ...docs];

describe("visual editor round trip", () => {
  it.each(cases)("gives %s back byte for byte when untouched", async (_name, body) => {
    const parts = bodyParts(body, "\n");
    expect(joinedBody(parts, (await opened(parts.core)).getMarkdown())).toBe(body);
  });

  it.each(cases)("rewrites only the block typed in, across %s", async (_name, body) => {
    const parts = bodyParts(body, "\n");
    const builder = await opened(parts.core);
    builder.editor.action((ctx) => {
      const state = ctx.get(editorStateCtx);
      const blocks = ctx.get(remarkCtx).parse(parts.core).children
        // An edited [text][ref] becomes [text](url), and a definition nobody else uses goes with it (SPEC-005).
        .flatMap(({type, position}) => position === undefined || type === "definition" ? [] : [position]);
      const ends = textEnds(state.doc);
      // At most eight blocks, spread over the document: writing the longest doc takes the editor a while.
      for (const end of ends.filter((_end, index) => index % Math.ceil(ends.length / 8) === 0)) {
        const edited = state.apply(state.tr.insertText("x", end));
        ctx.set(editorStateCtx, edited);
        const written = joinedBody(parts, builder.getMarkdown());
        expect(written).not.toMatch(/\\\[\\\[[A-Z][A-Z0-9]*-\d+|\\\[!/);
        // Read back, it is the edited document: the change is of form only.
        expect(meaning(ctx.get(parserCtx)(bodyParts(written, "\n").core))).toBe(meaning(edited.doc));
        const [from, to] = changedSpan(parts.core, bodyParts(written, "\n").core);
        const touched = blocks.filter(({start, end: stop}) => start.offset! < to && stop.offset! > from);
        expect(touched.length).toBeLessThanOrEqual(1);
      }
    });
  });
});

describe("formulas in the visual editor", () => {
  /** `core` written again with "x" typed at its end. */
  const typedAfter = async (core: string): Promise<string> => {
    const builder = await opened(core);
    builder.editor.action((ctx) => {
      const state = ctx.get(editorStateCtx);
      ctx.set(editorStateCtx, state.apply(state.tr.insertText("x", textEnds(state.doc).at(-1)!)));
    });
    return builder.getMarkdown().trimEnd();
  };

  it.each([
    "$\\{x\\}$ text", "\\*a\\* $\\{x\\}$ text", "$a \\\\ b$, $\\|a\\|\\,\\%\\$\\text{a\\_b}$ text", "- [ ] $\\{x\\}$ text",
    "> $$\n> \\{a\\} \\\\\n> b\n> $$ text", "see <https://example.com> $\\{x\\}$ text", "[$\\{x\\}$](u) text", "$5 \\*a\\* $6 text",
  ])("keep their backslashes: %s", async (core) => {
    expect(await typedAfter(core)).toBe(`${core}x`);
  });

  it("keep their backslashes next to a bare link", async () => {
    expect(await typedAfter("www.example.com $\\{x\\}$ text")).toMatch(/ \$\\\{x\\\}\$ textx$/);
  });

  it.each(["Set \\\\$HOME and \\\\$PATH", "C:\\\\$Recycle and D:\\\\$Data"])("do not double the backslashes of %s", async (core) => {
    const once = await typedAfter(core);
    await open?.destroy();
    expect(await typedAfter(once)).toBe(`${once}x`);
    expect(once.startsWith(core.slice(0, 20))).toBe(true);
  });

  it.each([
    "yolu \\$HOME\\\\.config:\\$PATH yap", "\\$\\\\{x\\\\}\\$", "awk '\\$1 ~ /\\\\.md\\$/'", "grep \"\\$x\\\\|\\$y\"",
    "\\$\\\\{x\\\\}\\$ and $\\{x\\}$ text", "**\\$a\\\\.b\\$** [c \\$\\\\{d\\$](u) \\$\\$ text", "C:\\\\\\$a\\\\.b\\$ text",
    "- [ ] \\$\\\\{x\\$ text", "\\$a\\\\.b\nc\\$ text",
  ])("are not made of escaped dollars: %s", async (core) => {
    // Read by a plain parser, not by the editor's own.
    const plain = (node: Nodes): string => "children" in node ? node.children.map(plain).join("") : "value" in node ? node.value : "";
    const textOf = (markdown: string): string => plain(fromMarkdown(markdown));
    const written = await typedAfter(core);
    expect(textOf(written)).toBe(`${textOf(core)}x`);
    await open?.destroy();
    expect(await typedAfter(written)).toBe(`${written}x`);
  });

  it.each([["run `echo \\$HOME now", "run `echo $HOME now`"], ["a `b\\$", "a `b$`"]])("stay whole in code typed around them: %s", async (core, written) => {
    const builder = await opened(core.replace("`", "\\`"));
    builder.editor.action((ctx) => {
      let state = ctx.get(editorStateCtx);
      const view = {composing: false, dispatch: (tr: Transaction) => { state = state.apply(tr); }, get state() { return state; }} as unknown as EditorView;
      const end = textEnds(state.doc).at(-1)!;
      state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, end)));
      // The input rules see the closing backtick before it is in the text.
      expect(state.plugins.some((plugin) => plugin.props.handleTextInput?.call(plugin, view, end, end, "`", () => state.tr) === true)).toBe(true);
      ctx.set(editorStateCtx, state);
    });
    expect(builder.getMarkdown().trimEnd()).toBe(written);
  });

  it("only show backslashes in formulas", async () => {
    const text = (await opened("\\{a\\} \\${x}$ $5 \\*b\\* $ $\\{x\\}$")).editor.action((ctx) => ctx.get(editorStateCtx).doc.textContent);
    expect(text).toBe("{a} ${x}$ $5 *b* $ $\\{x\\}$");
  });

  it.each(["$\\{a*b*c\\}$", "$\\{a\\}_{1} + \\{b\\}_{2}$", "$a &b \\\\ c$", "$\\left\\{ x \\right.$", "\\{no\\} $5"])("read back as typed: %s", async (typed) => {
    const builder = await opened("GONE");
    builder.editor.action((ctx) => {
      const state = ctx.get(editorStateCtx);
      ctx.set(editorStateCtx, state.apply(state.tr.insertText(typed, 1, 5)));
      expect(ctx.get(parserCtx)(builder.getMarkdown()).textContent).toBe(typed);
    });
  });
});

describe("code made of a whole paragraph", () => {
  it.each([
    ["ab\ncd", "`ab`\n`cd`"], ["ab\\\ncd", "`ab`\\\n`cd`"], ["**a\nb** c\nd", "`a`\n`b c`\n`d`"],
    ["> ab\n> cd", "> `ab`\n> `cd`"], ["ab ![x](a.png) cd", "`ab `![x](a.png)` cd`"],
    ["ab<br>cd", "`ab`<br>`cd`"],
  ])("keeps what is not text in it: %j", async (core, written) => {
    const builder = await opened(core);
    builder.editor.action((ctx) => {
      const state = ctx.get(editorStateCtx);
      const selected = state.apply(state.tr.setSelection(TextSelection.create(state.doc, core.startsWith(">") ? 2 : 1, textEnds(state.doc).at(-1)!)));
      expect(ctx.get(commandsCtx).get(toggleInlineCodeCommand.key)()(selected, (tr) => ctx.set(editorStateCtx, selected.apply(tr)))).toBe(true);
      const lines = (doc: Node): string => doc.textBetween(0, doc.content.size, "\n", "\n");
      expect(builder.getMarkdown().trimEnd()).toBe(written);
      expect(lines(ctx.get(parserCtx)(written))).toBe(lines(state.doc));
    });
  });
});

describe("visual editor line endings", () => {
  /** `body` with an "x" typed at the end of every block. */
  const typedIn = async (body: string): Promise<string> => {
    const parts = bodyParts(body, "\n");
    const builder = await opened(parts.core);
    builder.editor.action((ctx) => {
      const state = ctx.get(editorStateCtx);
      ctx.set(editorStateCtx, state.apply(textEnds(state.doc).reverse().reduce((tr, end) => tr.insertText("x", end), state.tr)));
    });
    return joinedBody(parts, builder.getMarkdown());
  };

  it("stay CRLF in a CRLF body, in code and in the blank lines between blocks too", async () => {
    const written = await typedIn("\r\n# T\r\n\r\nline\r\n\r\n```ts\r\na\r\nb\r\n```\r\n\r\n* a\r\n* b\r\n");
    expect(written).toContain("# Tx\r\n\r\nlinex\r\n\r\n```ts\r\na\r\nbx\r\n```\r\n");
    expect(written.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("stay CRLF in the crlf sample", async () => {
    const written = await typedIn(SAMPLES.find(([name]) => name === "crlf")![1]);
    expect(written.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  // The line ending of a body without one comes from the frontmatter (JOB-091).
  it.each(["", "hi"])("are the file's in a body that has none: %j", async (body) => {
    const head = "---\r\ntitle: a\r\n---";
    const parts = bodyParts(body, eolOf(head));
    const builder = await opened(parts.core);
    expect(joinedBody(parts, builder.getMarkdown())).toBe(body);
    builder.editor.action((ctx) => ctx.set(editorStateCtx, EditorState.create({doc: ctx.get(parserCtx)("new\n\nblock")})));
    const written = joinedBody(parts, builder.getMarkdown());
    expect(written).toMatch(/^new\r\n\r\nblock/);
    for (const opening of [head, `${head}\r\n`]) {
      expect(withBody(opening, written)).toBe(`${head}\r\n${written}`);
      expect(withBody(opening, written).replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
    }
  });

  it("stay as they were in the untouched blocks of a body that mixes both", () => {
    const body = "a\r\nb\r\n\r\nc\nd\n";
    const parts = bodyParts(body, "\n");
    expect(joinedBody(parts, parts.core)).toBe(body);
    expect(joinedBody(parts, `${parts.core}x`)).toBe("a\r\nb\r\n\r\nc\ndx\n");
  });
});

describe("visual editor lists of a footnote", () => {
  it.each(["> x", "```\n      x\n      ```"])("keep a tight item with %j as it is when text after it changes", async (block) => {
    const core = `T[^1]\n\n[^1]: n\n\n    - a\n      ${block}\n\n    > OLD`;
    const builder = await opened(core);
    builder.editor.action((ctx) => {
      const state = ctx.get(editorStateCtx);
      let at = -1;
      state.doc.descendants((node, pos) => {
        at = node.text === "OLD" ? pos : at;
      });
      ctx.set(editorStateCtx, state.apply(state.tr.insertText("NEW", at, at + 3)));
    });
    expect(builder.getMarkdown().trimEnd()).toBe(core.replace("OLD", "NEW"));
  });
});

describe("visual editor empty paragraphs", () => {
  /** What is written once the first text equal to `text` is deleted. */
  const without = async (core: string, text: string): Promise<string> => {
    const builder = await opened(core);
    builder.editor.action((ctx) => {
      const state = ctx.get(editorStateCtx);
      let at = -1;
      state.doc.descendants((node, pos) => {
        at = at === -1 && node.text === text ? pos : at;
      });
      ctx.set(editorStateCtx, state.apply(state.tr.delete(at, at + text.length)));
    });
    return builder.getMarkdown().trimEnd();
  };

  it("are not written as <br /> between top-level blocks", async () => {
    expect(await without("a\n\nGONE\n\nb", "GONE")).toMatch(/^a\n+b$/);
  });

  it("are not written as <br /> after other content of a footnote", async () => {
    expect(await without("T[^1]\n\n[^1]: note\n\n    GONE", "GONE")).toBe("T[^1]\n\n[^1]: note");
  });

  it("are not written as <br /> after an image in a footnote", async () => {
    expect(await without("T[^1]\n\n[^1]: note\n\n    ![](a.png)\n\n    GONE", "GONE")).toBe("T[^1]\n\n[^1]: note\n\n    ![](a.png)");
  });

  it.each([
    ["T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE"],
    ["T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE\n\n    more"],
    ["> T[^1]\n>\n> [^1]: n\n>\n>     GONE"],
    ["> T[^1]\n>\n> [^1]: n\n>\n>     - a\n>\n>     GONE"],
    ["- T[^1]\n\n  [^1]: n\n\n      - a\n\n      GONE"],
  ])("are not written as <br /> after a list or in an embedded footnote: %j", async (core) => {
    const written = await without(core, "GONE");
    expect(written).not.toContain("<br />");
    const read = (await opened(written)).editor.action((ctx) => ctx.get(editorStateCtx).doc);
    expect(read.textContent).toBe((await opened(core.replace("GONE", ""))).editor.action((ctx) => ctx.get(editorStateCtx).doc.textContent));
  });

  it.each(["- a\n\nGONE\n\np", "- a\n\nGONE", "> p\n>\n> GONE", "> p\n>\n> GONE\n\nq", "- > p\n  >\n  > GONE"])(
    "are not written as <br /> after a list or at the end of a quote: %j", async (core) => {
      const written = await without(core, "GONE");
      expect(written).not.toContain("<br />");
      const read = (await opened(written)).editor.action((ctx) => meaning(ctx.get(editorStateCtx).doc));
      // Without the empty paragraph, which the file no longer has.
      expect(read).toBe((await opened(core.replace("GONE", ""))).editor.action((ctx) => meaning(ctx.get(editorStateCtx).doc)));
    });

  // Each with the same document as it reads back: without the empty paragraphs.
  it.each([
    ["> - a\n>\n> GONE\n>\n> p", "> - a\n>\n> p"],
    ["> 1. a\n>\n> GONE\n>\n> p", "> 1. a\n>\n> p"],
    ["> - [ ] a\n>\n> GONE\n>\n> p", "> - [ ] a\n>\n> p"],
    ["> - a\n>   - b\n>\n> GONE\n>\n> p", "> - a\n>   - b\n>\n> p"],
    ["> > - a\n> >\n> > GONE\n> >\n> > p", "> > - a\n> >\n> > p"],
    ["- > - a\n  >\n  > GONE\n  >\n  > p", "- > - a\n  >\n  > p"],
    ["> - a\n>\n> <br />\n>\n> GONE\n>\n> p", "> - a\n>\n> p"],
    ["> - a\n>\n> GONE", "> - a"],
    ["> - a\n>\n> GONE\n\nz", "> - a\n\nz"],
    ["> - a\n>\n> <br />\n>\n> GONE\n\nz", "> - a\n\nz"],
    ["T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE\n\n    > q", "T[^1]\n\n[^1]: n\n\n    - a\n\n    > q"],
  ])("keep a list tight when other content follows: %j", async (core, same) => {
    const written = await without(core, "GONE");
    expect(written).not.toContain("<br />");
    const read = (await opened(written)).editor.action((ctx) => meaning(ctx.get(editorStateCtx).doc));
    expect(read).toBe((await opened(same)).editor.action((ctx) => meaning(ctx.get(editorStateCtx).doc)));
  });

  it("leave one blank line after a list of a footnote", async () => {
    expect(await without("T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE\n\n    > q", "GONE")).toBe("T[^1]\n\n[^1]: n\n\n    - a\n\n    > q");
  });

  it.each([["- a", "- b"], ["1. a", "2. b"]])("leave a loose list of a footnote loose: %s, %s", async (first, second) => {
    const core = `T[^1]\n\n[^1]: n\n\n    ${first}\n\n    ${second}\n\n    GONE\n\n    p`;
    expect(await without(core, "GONE")).toBe(core.replace("    GONE\n\n", ""));
  });

  it("leave a tight list of a footnote tight", async () => {
    expect(await without("T[^1]\n\n[^1]: n\n\n    - a\n    - b\n\n    GONE", "GONE")).toBe("T[^1]\n\n[^1]: n\n\n    - a\n    - b");
  });

  it.each(["- a\n\n      c\n    - b", "- a\n      - x\n\n      - y\n    - b"])("add no blank line between the items of a footnote list: %j", async (list) => {
    const core = `T[^1]\n\n[^1]: n\n\n    ${list}\n\n    GONE`;
    expect(await without(core, "GONE")).toBe(core.replace("\n\n    GONE", ""));
  });

  it("keep the lists of a quote apart", async () => {
    expect(await without("> - a\n>\n> GONE\n>\n> - b", "GONE")).toContain("<br />");
  });

  it("keep the lists of a footnote apart", async () => {
    const written = await without("T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE\n\n    - b", "GONE");
    expect(written).toContain("<br />");
  });

  it("keep the placeholder that starts a footnote, which would lose the rest without it", async () => {
    expect(await without("T[^1]\n\n[^1]: GONE\n\n    more", "GONE")).toBe("T[^1]\n\n[^1]: <br />\n\n    more");
  });

  it.each([["- a", "- b"], ["1. a", "1. b"], ["- [ ] a", "- [x] b"]])("keep the lists around them apart: %s, %s", async (first, second) => {
    const written = await without(`${first}\n\nGONE\n\n${second}`, "GONE");
    const lists = (await opened(written)).editor.action((ctx) => ctx.get(editorStateCtx).doc.children.filter(({type}) => type.name.endsWith("_list")));
    expect(lists).toHaveLength(2);
  });

  it("keep an indented HTML block out of the list before it", async () => {
    expect(await without("- a\n\nGONE\n\n  <!-- c -->", "GONE")).toContain("<br />");
  });

  it("keep the placeholder in a task, which would read back as text without it", async () => {
    expect(await without("- [ ] a\n- [ ] GONE", "GONE")).toBe("- [ ] a\n- [ ] <br />");
  });
});

describe("card links in the visual editor", () => {
  /** The text each link covers and the card it opens, in document order. */
  const linksIn = (state: EditorState): [string, string][] => (cardLinksKey.getState(state)?.find() ?? [])
    .sort((a, b) => a.from - b.from)
    .map(({from, to, spec}) => [state.doc.textBetween(from, to), (spec as {id: string}).id]);

  it("cover [[ID]] in text, marked text and tables, not in code or another link", async () => {
    const builder = await opened([
      "# On [[SPEC-1]]", "a [[A-1]][[A-2]] **[[JOB-3]]** `[[NO-1]]` [see [[NO-2]]](https://example.com) [[no-3]] [[NO]]",
      "| a |\n|---|\n| [[T-1]] |", "```\n[[NO-4]]\n```",
    ].join("\n\n"));
    expect(linksIn(builder.editor.action((ctx) => ctx.get(editorStateCtx))))
      .toEqual(["SPEC-1", "A-1", "A-2", "JOB-3", "T-1"].map((id) => [`[[${id}]]`, id]));
  });

  it("open from a position inside them, not at their edges", async () => {
    const state = (await opened("a [[A-1]][[A-2]]")).editor.action((ctx) => ctx.get(editorStateCtx));
    expect([3, 4, 9, 10, 11, 17].map((pos) => cardAt(state, pos))).toEqual([undefined, "A-1", "A-1", undefined, "A-2", undefined]);
  });

  it("follow the text as it is edited", async () => {
    const state = (await opened("see [[A-1]]")).editor.action((ctx) => ctx.get(editorStateCtx));
    const longer = state.apply(state.tr.insertText("2", state.doc.content.size - 3)); // before "]]"
    expect(linksIn(longer)).toEqual([["[[A-12]]", "A-12"]]);
    expect(linksIn(longer.apply(longer.tr.delete(5, 6)))).toEqual([]);
  });
});

describe("unescaped", () => {
  it("frees card references and alerts, and leaves what would become a link definition", () => {
    expect(unescaped("\\[\\[SPEC-012]] \\[\\[A-1\\]\\] \\[!NOTE]")).toBe("[[SPEC-012]] [[A-1]] [!NOTE]");
    expect(unescaped("\\[!NOTE]: x \\[a] \\[\\[lower-1]]")).toBe("\\[!NOTE]: x \\[a] \\[\\[lower-1]]");
  });
});
