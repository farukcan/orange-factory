import type {Node} from "@milkdown/kit/prose/model";
import {Plugin, PluginKey, type EditorState} from "@milkdown/kit/prose/state";
import {Decoration, DecorationSet, type EditorView} from "@milkdown/kit/prose/view";
import {$prose} from "@milkdown/kit/utils";
import {WIKI_LINK} from "../../../../shared/cards";

/**
 * `[[SPEC-012]]` drawn as a link (SPEC-005), by the preview's rules: not in code or inside another link. Only
 * decorations, so the document stays plain text and a click still puts the cursor in it. A double click,
 * ⌘/Ctrl+click, or ⌘/Ctrl+Enter with the cursor inside opens the card.
 */

export type CardLinkOptions = {
  hint: () => string; // the tooltip, in the panel's current language
  onOpen: (id: string) => void;
};

/** Holds the decorations; a transaction with this meta set redraws them (the hint's language changed). */
export const cardLinksKey = new PluginKey<DecorationSet>("cardLinks");

const cardLinks = (doc: Node, title: string): DecorationSet => {
  const links: Decoration[] = [];
  doc.descendants((node, pos, parent) => {
    if (node.text === undefined || parent?.type.spec.code || node.marks.some(({type}) => type.spec.code || type.name === "link")) {
      return;
    }
    for (const {0: written, 1: id, index} of node.text.matchAll(WIKI_LINK)) {
      links.push(Decoration.inline(pos + index, pos + index + written.length, {class: "card-ref", title}, {id}));
    }
  });
  return DecorationSet.create(doc, links);
};

// Ctrl+click on a Mac is its right click.
const opensOnClick = ({metaKey, ctrlKey}: MouseEvent): boolean => metaKey || (ctrlKey && !navigator.platform.startsWith("Mac"));

/** The card whose link has `pos` strictly inside: at its edge, ⌘/Ctrl+Enter keeps its other meaning (leaving a table). */
export const cardAt = (state: EditorState, pos: number): string | undefined => {
  const link = cardLinksKey.getState(state)?.find(pos, pos).find(({from, to}) => from < pos && pos < to);
  return (link?.spec as {id: string} | undefined)?.id;
};

/** The card whose link is under the mouse. Not by the event's target: Crepe draws its cursor there after the first click. */
const cardUnder = (view: EditorView, pos: number, {clientX, clientY}: MouseEvent): string | undefined => {
  const link = cardLinksKey.getState(view.state)?.find(pos, pos).find(({from, to}) => {
    // The outer half of an end bracket has the edge's position, and so has the blank space past the link or,
    // when the link starts a wrapped line, at the end of the line above.
    const start = view.coordsAtPos(from, 1);
    const end = view.coordsAtPos(to, -1);
    return (from < pos || (clientX >= start.left && clientY >= start.top)) && (pos < to || (clientX <= end.right && clientY <= end.bottom));
  });
  return (link?.spec as {id: string} | undefined)?.id;
};

export const cardLinksPlugin = ({hint, onOpen}: CardLinkOptions) => $prose(() => {
  const opened = (id: string | undefined): boolean => {
    if (id === undefined) {
      return false;
    }
    onOpen(id);
    return true;
  };
  return new Plugin<DecorationSet>({
    key: cardLinksKey,
    state: {
      init: (_config, {doc}) => cardLinks(doc, hint()),
      apply: (tr, links) => tr.docChanged || tr.getMeta(cardLinksKey) !== undefined ? cardLinks(tr.doc, hint()) : links,
    },
    props: {
      decorations: (state) => cardLinksKey.getState(state),
      handleClick: (view, pos, event) => opensOnClick(event) && opened(cardUnder(view, pos, event)),
      handleDOMEvents: {
        // At the second press: it selects the word, and the toolbar that brings up can take the release.
        mousedown: (view, event) => {
          const at = event.button === 0 && event.detail === 2 ? view.posAtCoords({left: event.clientX, top: event.clientY}) : null;
          if (at === null || !opened(cardUnder(view, at.pos, event))) {
            return false;
          }
          event.preventDefault();
          return true;
        },
      },
      handleKeyDown: ({state}, event) =>
        event.key === "Enter" && (event.metaKey || event.ctrlKey) && opened(cardAt(state, state.selection.head)),
    },
  });
});
