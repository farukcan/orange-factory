import type {Ctx} from "@milkdown/kit/ctx";
import {imageBlockConfig} from "@milkdown/kit/component/image-block";
import {inlineImageConfig} from "@milkdown/kit/component/image-inline";
import {Selection} from "@milkdown/kit/prose/state";
import type {NodeView, NodeViewConstructor} from "@milkdown/kit/prose/view";
import {fileButton} from "./file-button";
import {addImages, type ImageMessages} from "./images";

/**
 * The box that asks a new image for its address, in place of Crepe's: that one previews the address on every
 * key, and so sends a request for each half of it. Nothing is fetched here; Enter or the button sets the
 * address, and the image is then drawn; so does taking the editor's text (`setTypedAddresses`). A file picked
 * with the box's other button goes in as a pasted one does. Crepe's class names, icons and texts.
 * Past 100 lines on purpose: the box and what reads the boxes' typed addresses share its markup.
 */
export const addressInput = (ctx: Ctx, inline: boolean, images: ImageMessages): NodeViewConstructor => (node, view, getPos): NodeView => {
  const block = ctx.get(imageBlockConfig.key);
  const {imageIcon, confirmButton, uploadPlaceholderText} = inline ? ctx.get(inlineImageConfig.key) : block;
  const dom = document.createElement(inline ? "span" : "div");
  dom.className = inline ? "milkdown-image-inline" : "milkdown-image-block";
  const box = document.createElement("span");
  box.className = inline ? "image-edit empty-image-inline" : "image-edit";
  const icon = document.createElement("span");
  icon.className = "milkdown-icon image-icon";
  // Crepe's own SVG. Trimmed, as Crepe does: the editor keeps white space, so its line breaks would push the icon down.
  icon.innerHTML = (imageIcon ?? "").trim();
  const field = document.createElement("span");
  field.className = "link-importer";
  const input = document.createElement("input");
  input.className = "link-input-area";
  input.placeholder = uploadPlaceholderText;
  input.setAttribute("aria-label", uploadPlaceholderText);
  const confirm = document.createElement("button");
  confirm.type = "button";
  confirm.className = "confirm";
  confirm.innerHTML = (confirmButton ?? "").trim(); // Crepe's SVG, or its text already escaped
  confirm.setAttribute("aria-label", block.confirmButton ?? ""); // the inline button is only an icon
  confirm.style.display = "none";

  /** Gives the box's node these attributes, which draws the image in its place; false when the box is gone. */
  const fill = (attrs: {src: string; alt?: string}): boolean => {
    const pos = getPos();
    if (pos === undefined) {
      return false;
    }
    const focused = dom.contains(document.activeElement);
    const tr = view.state.tr;
    Object.entries(attrs).forEach(([name, value]) => tr.setNodeAttribute(pos, name, value));
    if (focused) {
      // In text, never on a next image: a key typed there would replace it.
      tr.setSelection(Selection.findFrom(tr.doc.resolve(pos + node.nodeSize), 1, true) ?? tr.selection);
    }
    view.dispatch(tr);
    if (focused) {
      view.focus(); // the box is gone and the focus with it: ⌘S would no longer reach the editor
    }
    return true;
  };
  const setAddress = (): void => {
    if (input.value !== "") {
      fill({src: input.value});
    }
  };
  const file = fileButton(images.choose(), (picked) => {
    addImages(view, {files: [picked], folders: []}, false, images, ([image]) => (fill(image) ? 1 : 0));
  });
  input.addEventListener("input", () => {
    confirm.style.display = input.value === "" ? "none" : "";
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault(); // it would submit a form around the editor
      setAddress();
    }
  });
  // Dragging over the text selects it, instead of moving the block.
  input.draggable = true;
  input.addEventListener("dragstart", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  confirm.addEventListener("click", setAddress);
  field.append(input);
  box.append(icon, field, confirm, ...file);
  dom.append(box);
  return {
    dom,
    update: (next) => next.type === node.type && next.attrs.src === "",
    stopEvent: ({target}) => target instanceof Element && target.closest("input, button") !== null,
    selectNode: () => dom.classList.add("selected"),
    deselectNode: () => dom.classList.remove("selected"),
  };
};

const inputsIn = (root: ParentNode): HTMLInputElement[] =>
  [...root.querySelectorAll<HTMLInputElement>(".image-edit .link-input-area")];

/** Whether a box holds an address that is not in the document yet. */
export const hasTypedAddress = (root: ParentNode): boolean => inputsIn(root).some(({value}) => value !== "");

/** Runs `redraw`, which makes the boxes of the same document anew, and puts the typed addresses back in them. */
export const keepTypedAddresses = (root: ParentNode, redraw: () => void): void => {
  const typed = inputsIn(root).map(({value}) => value);
  redraw();
  inputsIn(root).forEach((input, index) => {
    input.value = typed[index];
    input.dispatchEvent(new Event("input")); // shows the box's button
  });
};

/** Sets every typed address, as the boxes' own buttons do; an empty box stays. */
export const setTypedAddresses = (root: ParentNode): void =>
  root.querySelectorAll<HTMLButtonElement>(".image-edit .confirm").forEach((confirm) => confirm.click());
