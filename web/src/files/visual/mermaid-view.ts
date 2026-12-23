import {nodeViewCtx} from "@milkdown/kit/core";
import {CodeMirrorBlock, type CodeBlockConfig} from "@milkdown/kit/component/code-block";
import {codeBlockSchema} from "@milkdown/kit/preset/commonmark";
import type {NodeViewConstructor} from "@milkdown/kit/prose/view";
import {$view} from "@milkdown/kit/utils";
import {currentTheme, subscribeTheme} from "../../theme";
import {drawMermaid, type Drawn} from "../preview/mermaid-draw";

/**
 * Mermaid in the visual editor (SPEC-005): a block with code in it opens as its diagram, "Edit" and "Hide"
 * switch. Crepe's code block does both; this draws, and keeps the code open while the caret is in it. An
 * error comes with the code (styles/visual-editor.css).
 */

export type MermaidFailed = (message: string) => string;

type RenderPreview = CodeBlockConfig["renderPreview"];

const drawnElement = (drawn: Drawn, failed: MermaidFailed): HTMLElement => {
  const element = document.createElement("div");
  if ("error" in drawn) {
    element.className = "md-mermaid-failed error-line";
    element.textContent = failed(drawn.error);
  } else {
    element.className = "md-mermaid";
    element.innerHTML = `<div class="md-mermaid-svg">${drawn.svg}</div>`; // sanitised by mermaid's strict mode, then by Crepe
  }
  return element;
};

/** One block's diagram: `redraw` draws the last code again, in the theme on screen. */
const diagram = (failed: MermaidFailed): {render: RenderPreview; redraw: () => void} => {
  let latest: {code: string; show: Parameters<RenderPreview>[2]} | null = null;
  const redraw = (): void => {
    const drawing = latest;
    if (drawing !== null) {
      void drawMermaid(`mermaid-${crypto.randomUUID()}`, drawing.code, currentTheme()).then((drawn) => {
        if (latest === drawing) {
          drawing.show(drawnElement(drawn, failed));
        }
      });
    }
  };
  const render: RenderPreview = (language, code, show) => {
    latest = language === "mermaid" && code.trim() !== "" ? {code, show} : null;
    redraw();
    return latest === null ? null : undefined;
  };
  return {render, redraw};
};

/** Shows the code if only the diagram is; says whether it had to. */
const openCode = (block: HTMLElement): boolean => {
  const code = block.querySelector(".codemirror-host.hidden");
  if (code === null) {
    return false;
  }
  block.querySelector<HTMLElement>(".preview-toggle-button")?.click();
  code.classList.remove("hidden"); // Crepe does it a tick later, and what is hidden cannot take the focus
  return true;
};

/** Used after Crepe's code block feature: of two views for a node the later one counts. */
export const mermaidView = (failed: MermaidFailed) => $view(codeBlockSchema.node, (ctx): NodeViewConstructor => {
  const view: NodeViewConstructor = (node, ...rest) => {
    const crepe = ctx.get(nodeViewCtx).find(([id, other]) => id === codeBlockSchema.node.id && other !== view);
    const block = crepe?.[1](node, ...rest);
    if (!(block instanceof CodeMirrorBlock)) {
      throw new Error("Crepe has no code block view to draw mermaid in");
    }
    const {render, redraw} = diagram(failed);
    // Read when the block nears the screen. Only what is a diagram from the start opens as one: an empty
    // block, or one just turned into mermaid, would hide its code at the first letter typed.
    block.config = {
      ...block.config,
      renderPreview: render,
      previewOnlyByDefault: node.attrs.language === "mermaid" && node.textContent.trim() !== "",
    };
    // The caret in hidden code (arrow keys, undo) would type where nobody sees it. The code beside an
    // error is hidden for Crepe too: it must not go once it is valid again.
    const setSelection = block.setSelection.bind(block);
    block.setSelection = (anchor, head) => {
      setSelection(anchor, head);
      if (openCode(block.dom)) {
        setSelection(anchor, head);
      }
    };
    block.dom.addEventListener("focusin", ({target}) => {
      if (target instanceof Element && target.closest(".codemirror-host") !== null) {
        openCode(block.dom);
      }
    });
    // A click on the diagram would put the caret in the code behind it.
    block.dom.addEventListener("mousedown", (event) => {
      const onControl = event.target instanceof Element && event.target.closest(".codemirror-host, button, input, .md-mermaid-failed") !== null;
      if (!onControl && block.dom.querySelector(".codemirror-host.hidden") !== null) {
        event.preventDefault();
      }
    });
    const unsubscribe = subscribeTheme(redraw);
    const destroy = block.destroy.bind(block);
    block.destroy = () => {
      unsubscribe();
      destroy();
    };
    return block;
  };
  return view;
});
