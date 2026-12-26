import type {Ctx} from "@milkdown/kit/ctx";
import {Schema} from "@milkdown/kit/prose/model";
import {EditorState, type Transaction} from "@milkdown/kit/prose/state";
import type {EditorView} from "@milkdown/kit/prose/view";
import {afterEach, expect, it, vi} from "vitest";
import {addressInput, hasTypedAddress, keepTypedAddresses, setTypedAddresses} from "../web/src/files/visual/address-input";

/** Stand-in for the DOM (node has none): the image boxes of an editor, by what is typed in them. */
const editorWith = (values: string[]) => {
  const pressed: string[] = [];
  const root = {
    querySelectorAll: (selector: string) => ({
      ".image-edit .link-input-area": values.map((value) => ({value})),
      ".image-edit .confirm": values.map((value) => ({click: () => pressed.push(value)})),
    })[selector],
  } as unknown as ParentNode;
  return {root, pressed};
};

it("knows of an address typed in any of the boxes", () => {
  expect(hasTypedAddress(editorWith([]).root)).toBe(false);
  expect(hasTypedAddress(editorWith(["", ""]).root)).toBe(false);
  expect(hasTypedAddress(editorWith(["", "https://ext.test/a"]).root)).toBe(true);
});

it("presses the button of every box", () => {
  const {root, pressed} = editorWith(["a.png", "b.png"]);
  setTypedAddresses(root);
  expect(pressed).toEqual(["a.png", "b.png"]);
});

it("puts the typed addresses back in the boxes drawn anew", () => {
  const drawn = () => ["", "", ""].map((value) => ({value, dispatchEvent: vi.fn()}));
  let boxes = drawn();
  boxes[0].value = "a.png";
  boxes[2].value = "c.png";
  keepTypedAddresses({querySelectorAll: () => boxes} as unknown as ParentNode, () => {
    boxes = drawn();
  });
  expect(boxes.map(({value}) => value)).toEqual(["a.png", "", "c.png"]);
  expect(boxes[0].dispatchEvent).toHaveBeenCalledOnce();
});

const schema = new Schema({nodes: {
  doc: {content: "block+"}, paragraph: {group: "block", content: "text*"}, image: {group: "block", attrs: {src: {}, alt: {default: ""}}}, text: {},
}});
const image = (src: string) => schema.node("image", {src});
const paragraph = (text: string) => schema.node("paragraph", null, [schema.text(text)]);

type ImageMessages = Parameters<typeof addressInput>[2];
const silent: ImageMessages = {choose: () => "Choose", unnamed: () => "", refused: (name, why) => `${name}:${why}`, report: () => undefined};

/** The box of the empty image between "top" and another image, with the focus in that box or not. */
const boxWith = (focused: boolean, images: ImageMessages, getPos: () => number | undefined) => {
  type Listener = (event: object) => void;
  const listeners: Record<string, Listener> = {}; // of the input: the only element with a "keydown"
  const input: {value: string; files?: File[]} = {value: "a.png"};
  vi.stubGlobal("document", {
    activeElement: input,
    createElement: (tag: string) => Object.assign(tag === "input" ? input : {}, {
      style: {}, setAttribute: () => undefined, append: () => undefined, click: () => undefined, contains: () => focused,
      addEventListener: (type: string, listener: Listener) => {
        listeners[type] = listener;
      },
    }),
  });
  let state = EditorState.create({doc: schema.node("doc", null, [paragraph("top"), image(""), image("b.png"), paragraph("end")])});
  const focus = vi.fn();
  const view = {
    get state() {
      return state;
    },
    dispatch: (tr: Transaction) => {
      state = state.apply(tr);
    },
    focus,
  } as unknown as EditorView;
  addressInput({get: () => ({})} as unknown as Ctx, false, images)(state.doc.child(1), view, getPos, [], {} as never);
  return {
    listeners,
    input,
    focus,
    image: () => state.doc.child(1).attrs as {src: string; alt?: string},
    caretIn: () => state.selection.$from.parent.textContent,
  };
};

const enterAddress = (focused: boolean) => {
  const box = boxWith(focused, silent, () => 5);
  box.listeners.keydown({key: "Enter", isComposing: false, preventDefault: () => undefined});
  return {src: box.image().src, caretIn: box.caretIn(), focus: box.focus};
};

/** Picks `file` in the box's file dialog; resolves once it is reported. */
const pickFile = async (file: File, getPos: () => number | undefined) => {
  const report = vi.fn<ImageMessages["report"]>();
  const box = boxWith(true, {...silent, report}, getPos);
  box.input.files = [file];
  box.listeners.change({});
  await vi.waitFor(() => expect(report).toHaveBeenCalled());
  return {...box, report};
};

afterEach(() => {
  vi.unstubAllGlobals();
});

it("hands the focus to the editor, in the text after the image", () => {
  const {src, caretIn, focus} = enterAddress(true);
  expect(src).toBe("a.png");
  expect(caretIn).toBe("end");
  expect(focus).toHaveBeenCalledOnce();
});

it("leaves the focus and the caret when they are elsewhere", () => {
  const {src, caretIn, focus} = enterAddress(false);
  expect(src).toBe("a.png");
  expect(caretIn).toBe("top");
  expect(focus).not.toHaveBeenCalled();
});

it("puts a picked image in the box's place", async () => {
  vi.stubGlobal("FileReader", class {
    result = "data:image/png;base64,AA==";
    onload: () => void = () => undefined;
    readAsDataURL(): void {
      queueMicrotask(() => this.onload());
    }
  });
  const {image, caretIn, focus, report} = await pickFile(new File(["\x89PNG\r\n\x1a\n"].map((text) => Buffer.from(text, "latin1")), "shot.png"), () => 5);
  expect(image().src).toBe("data:image/png;base64,AA==");
  expect(image().alt).toBe("shot.png");
  expect(caretIn()).toBe("end");
  expect(focus).toHaveBeenCalledOnce();
  expect(report).toHaveBeenCalledWith(1, []);
});

it("keeps the box and its address when the picked file is refused", async () => {
  const {image, input, report} = await pickFile(new File(["<svg/>"], "a.svg"), () => 5);
  expect(image().src).toBe("");
  expect(report).toHaveBeenCalledWith(0, ["a.svg:type"]);
  expect(input.value).toBe(""); // the stand-in is also the file input: emptied, so the same file can be picked again
});

it("changes nothing when the file dialog is cancelled", () => {
  const report = vi.fn<ImageMessages["report"]>();
  const box = boxWith(true, {...silent, report}, () => 5);
  box.input.files = [];
  box.listeners.change({});
  expect(box.image().src).toBe("");
  expect(report).not.toHaveBeenCalled();
});

it("adds nothing when the box is gone by the time the file is read", async () => {
  vi.stubGlobal("FileReader", class {
    result = "data:image/png;base64,AA==";
    onload: () => void = () => undefined;
    readAsDataURL(): void {
      queueMicrotask(() => this.onload());
    }
  });
  const png = new File([Buffer.from("\x89PNG\r\n\x1a\n", "latin1")], "shot.png");
  const {image, focus, report} = await pickFile(png, () => undefined);
  expect(image().src).toBe("");
  expect(focus).not.toHaveBeenCalled();
  expect(report).toHaveBeenCalledWith(0, []);
});
