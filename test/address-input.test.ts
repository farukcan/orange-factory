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
  doc: {content: "block+"}, paragraph: {group: "block", content: "text*"}, image: {group: "block", attrs: {src: {}}}, text: {},
}});
const image = (src: string) => schema.node("image", {src});
const paragraph = (text: string) => schema.node("paragraph", null, [schema.text(text)]);

/** Enter in the box of the empty image between "top" and another image, with the focus in that box or not. */
const enterAddress = (focused: boolean) => {
  type Listener = (event: object) => void;
  const listeners: Record<string, Listener> = {}; // of the input: the only element with a "keydown"
  const input = {value: "a.png"};
  vi.stubGlobal("document", {
    activeElement: input,
    createElement: (tag: string) => Object.assign(tag === "input" ? input : {}, {
      style: {}, setAttribute: () => undefined, append: () => undefined, contains: () => focused,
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
  addressInput({get: () => ({})} as unknown as Ctx, false)(state.doc.child(1), view, () => 5, [], {} as never);
  listeners.keydown({key: "Enter", isComposing: false, preventDefault: () => undefined});
  return {src: state.doc.child(1).attrs.src as string, caretIn: state.selection.$from.parent.textContent, focus};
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
