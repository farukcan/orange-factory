import {expect, it} from "vitest";
import {hasTypedAddress, setTypedAddresses} from "../web/src/files/visual/address-input";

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
