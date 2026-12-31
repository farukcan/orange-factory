import {EditorView} from "@codemirror/view";
import {CrepeBuilder, type CrepeLocale} from "@milkdown/crepe/builder";
import {blockEdit} from "@milkdown/crepe/feature/block-edit";
import {codeMirror} from "@milkdown/crepe/feature/code-mirror";
import {cursor} from "@milkdown/crepe/feature/cursor";
import {imageBlock} from "@milkdown/crepe/feature/image-block";
import {linkTooltip} from "@milkdown/crepe/feature/link-tooltip";
import {listItem} from "@milkdown/crepe/feature/list-item";
import {placeholder} from "@milkdown/crepe/feature/placeholder";
import {table} from "@milkdown/crepe/feature/table";
import {toolbar} from "@milkdown/crepe/feature/toolbar";
import {editorViewOptionsCtx} from "@milkdown/kit/core";
import {uploadPlugin} from "@milkdown/kit/plugin/upload";
import {$remark} from "@milkdown/kit/utils";
import {remarkFootnoteIndent} from "../footnote-indent";
import {imageSrc} from "../preview/links";
import {cardLinksPlugin, type CardLinkOptions} from "./card-links";
import {CODE_LANGUAGES, CODE_THEME} from "./code-highlight";
import {codeWithoutEscapes, escapedDollarMark} from "./escaped-dollar";
import {codeBlockWithMeta, keepReferences} from "./markdown-syntax";
import {imageHandlers, type ImageMessages} from "./images";
import {mathEscapes} from "./math-escapes";
import {mediaViews, type MediaOff} from "./media-view";
import {mermaidView, type MermaidFailed} from "./mermaid-view";
import {slashMenu} from "./slash-menu";
import {scrollSides} from "./visible-area";

/** Crepe as the panel sets it up (AD-004): untouched blocks keep their source byte for byte. */

export type BuilderOptions = {
  root: Element;
  path: string; // of the markdown file: its relative media paths resolve against it
  markdown: string;
  labelledBy: string;
  locale: Partial<CrepeLocale>;
  mediaOff: MediaOff;
  mermaidFailed: MermaidFailed;
  menuLabel: () => string;
  cardLinks: CardLinkOptions;
  images: ImageMessages;
};

/** How far down the block handle moves from where Crepe puts it, to be on the block's first line. */
const handleShift = (type: string, el: HTMLElement): number => {
  if (type === "heading") { // centred on the whole heading, which can wrap
    const {lineHeight, paddingTop, paddingBottom} = getComputedStyle(el);
    return (parseFloat(lineHeight) + parseFloat(paddingTop) + parseFloat(paddingBottom) - el.offsetHeight) / 2;
  }
  // The first row of a table and of a code block (its language) starts lower than a paragraph's text (visual-editor.css).
  return ["table", "code_block"].includes(type) ? 6 : 0;
};

export const visualBuilder = ({root, path, markdown, labelledBy, locale, mediaOff, mermaidFailed, menuLabel, cardLinks, images}: BuilderOptions): CrepeBuilder => {
  const builder = new CrepeBuilder({root, defaultValue: markdown, preserveSource: true, tabIndent: false, ariaLabelledBy: labelledBy, locale})
    .addFeature(codeMirror, {
      languages: CODE_LANGUAGES, theme: CODE_THEME,
      extensions: [EditorView.scrollMargins.of(() => ({top: scrollSides(root, 0).top}))],
    })
    .addFeature(listItem)
    .addFeature(linkTooltip)
    .addFeature(cursor)
    // Resizing would write its ratio into the alt text ("![alt|0.75](…)"), which only Crepe reads.
    .addFeature(imageBlock, {proxyDomURL: (url) => imageSrc(path, url) ?? url, resizable: false})
    .addFeature(blockEdit, {
      ...slashMenu(`${labelledBy}-menu`, menuLabel),
      blockHandle: {getOffset: ({active}) => ({mainAxis: 16, crossAxis: handleShift(active.node.type.name, active.el)})},
    })
    .addFeature(toolbar)
    .addFeature(placeholder)
    // A click puts the cursor in a cell, as it does elsewhere: selecting the cell would let the next key replace it.
    .addFeature(table, {selectCellOnClick: false});
  builder.editor
    .config(keepReferences)
    // The caret stays clear of the bars over the text (5: ProseMirror's own margin).
    .config((ctx) => ctx.update(editorViewOptionsCtx, (options) => ({...options, scrollThreshold: scrollSides(root, 0), scrollMargin: scrollSides(root, 5)})))
    // As editor props they come before the plugins: the clipboard's would paste a copied file's name, or the HTML beside it.
    .config((ctx) => ctx.update(editorViewOptionsCtx, (options) => ({...options, ...imageHandlers(images)})))
    .use($remark("footnoteIndent", () => remarkFootnoteIndent))
    .use(mathEscapes)
    .use(escapedDollarMark)
    .use(codeWithoutEscapes)
    .use(codeBlockWithMeta)
    .use(mermaidView(mermaidFailed))
    .use(mediaViews(path, mediaOff, images))
    .use(cardLinksPlugin(cardLinks));
  // It takes every drop that carries a file, so also a drag of an image within the editor, which is a move.
  void builder.editor.remove(uploadPlugin);
  return builder;
};
