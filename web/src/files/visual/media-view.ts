import {nodeViewCtx} from "@milkdown/kit/core";
import {imageBlockSchema} from "@milkdown/kit/component/image-block";
import {imageSchema} from "@milkdown/kit/preset/commonmark";
import type {NodeView, NodeViewConstructor} from "@milkdown/kit/prose/view";
import {$view} from "@milkdown/kit/utils";
import {kindByName} from "../../../../shared/files";
import {imageSrc} from "../preview/links";
import {addressInput} from "./address-input";
import type {ImageMessages} from "./images";

/**
 * What Crepe's image view cannot show, by the preview's rules (MediaView): video and sound get a
 * player, a path outside the project or of another scheme a note. An image without an address gets the
 * panel's own box for it. Everything else stays Crepe's image.
 */

export type MediaOff = (what: string) => string;

const mediaElement = (path: string, src: string, alt: string, mediaOff: MediaOff): HTMLElement | null => {
  const url = imageSrc(path, src);
  if (url === null) {
    const note = document.createElement("span");
    note.className = "md-image-off";
    note.textContent = mediaOff(alt === "" ? src : alt);
    return note;
  }
  const kind = kindByName(src.split(/[?#]/)[0]);
  if (kind !== "video" && kind !== "audio") {
    return null;
  }
  const player = document.createElement(kind);
  player.src = url;
  player.controls = true;
  player.preload = "metadata";
  player.setAttribute("aria-label", alt === "" ? src : alt);
  return player;
};

const viewFor = (schema: typeof imageBlockSchema | typeof imageSchema, path: string, mediaOff: MediaOff, images: ImageMessages) =>
  $view(schema.node, (ctx): NodeViewConstructor => {
    const view: NodeViewConstructor = (node, ...rest): NodeView => {
      const {src, alt} = node.attrs as {src: string; alt: string | null};
      if (src === "") {
        return addressInput(ctx, schema === imageSchema, images)(node, ...rest);
      }
      const dom = mediaElement(path, src, alt ?? "", mediaOff);
      if (dom === null) {
        const crepe = ctx.get(nodeViewCtx).find(([id, other]) => id === schema.node.id && other !== view);
        if (crepe === undefined) {
          throw new Error(`Crepe has no view for "${schema.node.id}"`);
        }
        const image = crepe[1](node, ...rest);
        // Another src may be a video or a refused path: drawn anew, so that this view decides again.
        return {...image, update: (...next) => next[0].attrs.src === src && image.update?.(...next) === true};
      }
      return {
        dom,
        update: (next) => next.hasMarkup(node.type, node.attrs, node.marks),
        // Keys pressed on the player drive the player, not the document.
        stopEvent: (event) => event instanceof KeyboardEvent,
      };
    };
    return view;
  });

/** Used after Crepe's image feature: of two views for a node the later one counts. */
export const mediaViews = (path: string, mediaOff: MediaOff, images: ImageMessages) =>
  [viewFor(imageBlockSchema, path, mediaOff, images), viewFor(imageSchema, path, mediaOff, images)];
