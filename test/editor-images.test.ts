import type {CrepeBuilder} from "@milkdown/crepe/builder";
import type {Nodes} from "mdast";
import {fromMarkdown} from "mdast-util-from-markdown";
import {editorStateCtx, parserCtx, serializerCtx} from "@milkdown/kit/core";
import {EditorState, TextSelection} from "@milkdown/kit/prose/state";
import type {EditorView} from "@milkdown/kit/prose/view";
import {afterAll, afterEach, beforeAll, describe, expect, it, vi} from "vitest";
import {MAX_ATTACHMENT_BYTES} from "../shared/attachments";
import {textAfterSave} from "../web/src/files/useFileEditor";
import {visualBuilder, type BuilderOptions} from "../web/src/files/visual/builder";
import {dropSelection, imageHandlers, readImage, withImages} from "../web/src/files/visual/images";

/** Images pasted or dropped into the visual editor (MD-036). */

/** The addresses of the images of `markdown`, as the save reads them (CommonMark). */
const fromMarkdownImages = (markdown: string): string[] => {
  const urls = (node: Nodes): string[] => (node.type === "image" ? [node.url] : "children" in node ? node.children.flatMap(urls) : []);
  return urls(fromMarkdown(markdown));
};

const PNG = "\x89PNG\r\n\x1a\nrest";
const fileOf = (name: string, content: string): File => new File([Buffer.from(content, "latin1")], name);

beforeAll(() => {
  // Node has no FileReader; only `readAsDataURL` is used.
  vi.stubGlobal("FileReader", class {
    result = "";
    onload: () => void = () => undefined;
    readAsDataURL(blob: Blob): void {
      void blob.arrayBuffer().then((buffer) => {
        this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString("base64")}`;
        this.onload();
      });
    }
  });
});
afterAll(() => vi.unstubAllGlobals());

let open: CrepeBuilder | null = null;
afterEach(async () => {
  await open?.destroy();
  open = null;
});

const opened = async (markdown: string): Promise<CrepeBuilder> => {
  open = visualBuilder({root: {} as BuilderOptions["root"], path: "a.md", markdown, labelledBy: "x", locale: {}, mediaOff: String, mermaidFailed: String, menuLabel: () => "x",
    cardLinks: {hint: () => "hint", onOpen: () => undefined}, images: {choose: () => "Choose", unnamed: () => "x", refused: String, report: () => undefined}});
  open.editor.enableView(false);
  await open.create();
  return open;
};

/** The state of `markdown` with the cursor at the end of the text `after`. */
const stateAt = (builder: CrepeBuilder, after: string): EditorState => {
  const state = builder.editor.ctx.get(editorStateCtx);
  let at = -1;
  state.doc.descendants((node, pos) => {
    at = node.isText && node.text!.includes(after) ? pos + node.text!.indexOf(after) + after.length : at;
  });
  return state.apply(state.tr.setSelection(TextSelection.create(state.doc, at)));
};

const written = (builder: CrepeBuilder, state: EditorState): string => builder.editor.ctx.get(serializerCtx)(state.doc).trim();

const IMAGES = [{src: "data:image/png;base64,AA==", alt: "one"}, {src: "data:image/gif;base64,AA==", alt: "two"}];

describe("readImage", () => {
  it("takes the type from the first bytes, not the name", async () => {
    expect(await readImage(fileOf("a.jpg", PNG))).toEqual({src: `data:image/png;base64,${Buffer.from(PNG, "latin1").toString("base64")}`});
    expect(await readImage(fileOf("a.png", "<svg/>"))).toEqual({refused: "type"});
  });

  it("refuses more than 10 MB", async () => {
    expect(await readImage(fileOf("a.png", PNG.padEnd(MAX_ATTACHMENT_BYTES + 1, "x")))).toEqual({refused: "size"});
  });
});

describe("withImages", () => {
  it("puts the images in order as blocks, the cursor in the text after them", async () => {
    const builder = await opened("Before\n\nAfter\n");
    const state = stateAt(builder, "Before");
    const next = state.apply(withImages(state, IMAGES));
    expect(written(builder, next)).toBe("Before\n\n![one](data:image/png;base64,AA==)\n\n![two](data:image/gif;base64,AA==)\n\nAfter");
    expect(next.selection).toBeInstanceOf(TextSelection);
    expect(next.selection.$from.parent.textContent).toBe("After");
  });

  it("does not replace the image of the paste before", async () => {
    const builder = await opened("Text\n");
    const first = stateAt(builder, "Text");
    const state = first.apply(withImages(first, [IMAGES[0]]));
    const next = state.apply(withImages(state, [IMAGES[1]]));
    expect(written(builder, next)).toContain("![one]");
    expect(written(builder, next).indexOf("![one]")).toBeLessThan(written(builder, next).indexOf("![two]"));
  });

  it("stays out of a table that follows", async () => {
    const builder = await opened("Text\n\n| a | b |\n|---|---|\n| c | d |\n");
    const first = stateAt(builder, "Text");
    const state = first.apply(withImages(first, [IMAGES[0]]));
    const markdown = written(builder, state.apply(withImages(state, [IMAGES[1]])));
    expect(markdown.indexOf("![two]")).toBeLessThan(markdown.indexOf("| a"));
  });

  it("keeps a table whole", async () => {
    const builder = await opened("| a | b |\n|---|---|\n| cell | d |\n");
    const state = stateAt(builder, "cell");
    const markdown = written(builder, state.apply(withImages(state, [IMAGES[0]])));
    expect(markdown).toContain("cell![one](data:image/png;base64,AA==)");
    expect(builder.editor.ctx.get(parserCtx)(markdown).childCount).toBeGreaterThan(0);
    expect(markdown.split("\n")).toHaveLength(3);
  });
});

describe("dropSelection", () => {
  it.each(["```js\nx\n```", "| a |\n|---|\n| c |"])("drops between a paragraph and the block after it: %s", async (block) => {
    const builder = await opened(`Text\n\n${block}\n`);
    // As in the editor, which has had its first transaction, and with it the empty last paragraph.
    const empty = builder.editor.ctx.get(editorStateCtx);
    const state = empty.apply(empty.tr);
    const at = state.doc.child(0).nodeSize;
    const dropped = state.apply(state.tr.setSelection(dropSelection(state.doc, at)));
    const next = dropped.apply(withImages(dropped, [IMAGES[0]]));
    expect(written(builder, next)).toBe(written(builder, state).replace("Text\n\n", "Text\n\n![one](data:image/png;base64,AA==)\n\n"));
  });
});

describe("every position of a mixed document", () => {
  // Each image must come out as a markdown image the save can find: not escaped, not inside code or HTML.
  it("takes a drop or a paste without losing the image", async () => {
    const builder = await opened("# Head\n\n- item\n\n> quote\n\n```js\ncode\n```\n\n| a |\n|---|\n| c |\n\n<div>html</div>\n\n![old](x.png)\n\nText *end*\n");
    const empty = builder.editor.ctx.get(editorStateCtx);
    const state = empty.apply(empty.tr);
    const lost: number[] = [];
    for (let pos = 0; pos <= state.doc.content.size; pos++) {
      const at = state.apply(state.tr.setSelection(dropSelection(state.doc, pos)));
      const next = at.apply(withImages(at, [IMAGES[0]]));
      next.doc.check();
      if (!fromMarkdownImages(written(builder, next)).includes(IMAGES[0].src)) {
        lost.push(pos);
      }
    }
    expect(lost).toEqual([]);
  });
});

describe("textAfterSave", () => {
  it("takes the server's text, but keeps what was typed during the save", () => {
    expect(textAfterSave("![a](data:x)", "![a](data:x)", "![a](assets/a.png)")).toBe("![a](assets/a.png)");
    expect(textAfterSave("![a](data:x) more", "![a](data:x)", "![a](assets/a.png)")).toBe("![a](data:x) more");
  });
});

const transfer = (files: File[], text: string): DataTransfer => ({
  items: files.map((file) => ({kind: "file", getAsFile: () => file, webkitGetAsEntry: () => null})),
  getData: () => text,
}) as unknown as DataTransfer;

describe("imageHandlers", () => {
  const handlers = imageHandlers({choose: () => "Choose", unnamed: () => "Screenshot", refused: (name, why) => `${name}:${why}`, report: () => undefined});
  const viewOf = async (dragging: boolean): Promise<EditorView> => ({
    state: (await opened("Text\n")).editor.ctx.get(editorStateCtx), dragging: dragging ? {} : null, isDestroyed: false, dispatch: () => undefined,
  }) as unknown as EditorView;
  const paste = async (files: File[], text: string): Promise<boolean> =>
    handlers.handlePaste(await viewOf(false), {clipboardData: transfer(files, text)} as ClipboardEvent);

  it("takes a file with no text or only its name, and leaves text to the editor", async () => {
    expect(await paste([fileOf("image.png", PNG)], "")).toBe(true);
    await open?.destroy();
    expect(await paste([fileOf("a.png", PNG)], "a.png")).toBe(true);
    await open?.destroy();
    expect(await paste([fileOf("image.png", PNG)], "cell text")).toBe(false);
    await open?.destroy();
    expect(await paste([], "plain")).toBe(false);
  });

  it("leaves a drag within the editor to it", async () => {
    const event = {dataTransfer: transfer([fileOf("a.png", PNG)], "")} as DragEvent;
    expect(handlers.handleDrop(await viewOf(true), event)).toBe(false);
  });
});
