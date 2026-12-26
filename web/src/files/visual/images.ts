import {Fragment, Slice, type Node} from "@milkdown/kit/prose/model";
import {GapCursor} from "@milkdown/kit/prose/gapcursor";
import {Selection, TextSelection, type EditorState, type Transaction} from "@milkdown/kit/prose/state";
import {isInTable} from "@milkdown/kit/prose/tables";
import type {EditorView} from "@milkdown/kit/prose/view";
import {MAX_ATTACHMENT_BYTES} from "../../../../shared/attachments";
import {IMAGE_HEAD_BYTES, imageTypeOf} from "../../../../shared/images";
import {messageOf} from "../../api";
import {isOnlyNames, pickedFrom, type Picked} from "../../session/picked-files";

/**
 * Images pasted, dropped or picked into the visual editor (MD-036): held in the document as base64, written as
 * files by the save. Past 100 lines on purpose: one path from the event to the document.
 */

export type Refusal = "type" | "size";

export type ImageMessages = {
  choose: () => string; // the label of an empty box's file button
  unnamed: () => string; // the alt text of a pasted picture that has no name of its own
  refused: (name: string, why: Refusal) => string;
  report: (added: number, refused: string[]) => void;
};

export type NewImage = {src: string; alt: string};

const dataUrl = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result as string);
  reader.onerror = () => reject(reader.error ?? new Error("could not read the image"));
  reader.readAsDataURL(blob);
});

/** The one check every way of adding an image goes through: its address for the document, or why it is refused. */
export const readImage = async (file: File): Promise<{src: string} | {refused: Refusal}> => {
  const type = imageTypeOf(new Uint8Array(await file.slice(0, IMAGE_HEAD_BYTES).arrayBuffer()));
  if (type === null) {
    return {refused: "type"};
  }
  return file.size > MAX_ATTACHMENT_BYTES ? {refused: "size"} : {src: await dataUrl(new Blob([file], {type: `image/${type}`}))};
};

/** The images in place of the selection, as blocks (inline in a table cell, which holds no block), the cursor after them. */
export const withImages = (state: EditorState, images: NewImage[]): Transaction => {
  const inline = isInTable(state);
  const type = state.schema.nodes[inline ? "image" : "image-block"];
  const nodes: Node[] = images.map((image) => type.create(image));
  const tr = state.tr.replaceSelection(new Slice(Fragment.from(nodes), 0, 0));
  if (inline) {
    return tr.scrollIntoView();
  }
  let after = -1;
  tr.doc.descendants((node, pos) => {
    after = node === nodes[nodes.length - 1] ? pos + node.nodeSize : after;
  });
  // Never left on an image, which the next paste would replace, nor taken into a table or list that follows.
  if (tr.doc.nodeAt(after) === null) {
    tr.insert(after, state.schema.nodes.paragraph.create());
  }
  const next = tr.doc.nodeAt(after)!;
  const $after = tr.doc.resolve(after);
  return tr.setSelection(next.isTextblock && next.type.spec.code !== true ? TextSelection.create(tr.doc, after + 1) : new GapCursor($after)).scrollIntoView();
};

/** Where a drop at `pos` puts the images: there in text, else between the blocks, never into a code block or table beside it. */
export const dropSelection = (doc: Node, pos: number): Selection => {
  const $pos = doc.resolve(pos);
  if ($pos.parent.type.spec.code === true) {
    return new GapCursor(doc.resolve($pos.before()));
  }
  if ($pos.parent.inlineContent) {
    return TextSelection.create(doc, pos);
  }
  const block = doc.type.schema.nodes["image-block"];
  // Between the rows or cells of a table no block fits: the nearest text.
  return $pos.parent.canReplaceWith($pos.index(), $pos.index(), block) ? new GapCursor($pos) : Selection.near($pos);
};

const readAndInsert = async (view: EditorView, {files, folders}: Picked, pasted: boolean, messages: ImageMessages, insert: (images: NewImage[]) => number): Promise<void> => {
  const read = await Promise.all(files.map(async (file) => ({file, result: await readImage(file)})));
  if (view.isDestroyed) {
    return;
  }
  // A clipboard picture without a name comes as "image.png".
  const images = read.flatMap(({file, result}) => ("src" in result
    ? [{src: result.src, alt: pasted && /^image\.[a-z]+$/i.test(file.name) ? messages.unnamed() : file.name}] : []));
  messages.report(images.length > 0 ? insert(images) : 0, [
    ...folders.map((name) => messages.refused(name, "type")),
    ...read.flatMap(({file, result}) => ("refused" in result ? [messages.refused(file.name, result.refused)] : [])),
  ]);
};

/** The one way an image file gets into the document. `insert` puts the accepted ones in and says how many it did. */
export const addImages = (view: EditorView, picked: Picked, pasted: boolean, messages: ImageMessages, insert: (images: NewImage[]) => number): void => {
  readAndInsert(view, picked, pasted, messages, insert).catch((error: unknown) => messages.report(0, [messageOf(error)]));
};

/** ProseMirror's paste and drop props. What brings no file is left to the editor. */
export const imageHandlers = (messages: ImageMessages) => {
  const add = (view: EditorView, picked: Picked, pasted: boolean): void => addImages(view, picked, pasted, messages, (images) => {
    view.dispatch(withImages(view.state, images));
    return images.length;
  });
  return {
    handlePaste: (view: EditorView, event: ClipboardEvent): boolean => {
      const data = event.clipboardData;
      if (data === null || view.state.selection.$from.parent.type.spec.code === true) {
        return false;
      }
      const picked = pickedFrom(data);
      const names = [...picked.files.map((file) => file.name), ...picked.folders];
      // Text beside a file (Word, Excel) is what was copied; the names Finder adds are not.
      if (names.length === 0 || !isOnlyNames(data.getData("text/plain"), names)) {
        return false;
      }
      add(view, picked, true);
      return true;
    },
    handleDrop: (view: EditorView, event: DragEvent): boolean => {
      // A drag from within the editor also carries the image as a file: it is a move, not a new image.
      if (view.dragging !== null || event.dataTransfer === null) {
        return false;
      }
      const picked = pickedFrom(event.dataTransfer);
      const at = view.posAtCoords({left: event.clientX, top: event.clientY});
      if (picked.files.length + picked.folders.length === 0 || at === null) {
        return false;
      }
      // The cursor goes there now and follows the edits made while the files are read.
      view.dispatch(view.state.tr.setSelection(dropSelection(view.state.doc, at.pos)));
      view.focus();
      add(view, picked, false);
      return true;
    },
  };
};
