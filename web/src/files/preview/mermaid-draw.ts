import type {MermaidConfig} from "mermaid";
import {cssColor, type Theme} from "../../theme";
import {darkVariables} from "./mermaid-dark";

/**
 * Draws mermaid code, for the preview and the visual editor. mermaid (~2 MB) is imported on the first
 * diagram only, in `strict` security mode (labels sanitised, no click handlers), themed to the panel's palette.
 */

const FONT = "'IBM Plex Mono', ui-monospace, monospace";

// The panel's colour tokens of the theme on screen: mermaid wants literal values, not var().
const config = (theme: Theme): MermaidConfig => ({
  startOnLoad: false,
  securityLevel: "strict",
  suppressErrorRendering: true,
  theme: "base",
  fontFamily: FONT,
  themeVariables: {
    darkMode: theme === "dark",
    fontFamily: FONT,
    fontSize: "13px",
    background: cssColor("--cell"),
    primaryColor: cssColor("--cell"),
    primaryTextColor: cssColor("--ink"),
    primaryBorderColor: cssColor("--ink"),
    secondaryColor: cssColor("--alu"),
    tertiaryColor: cssColor("--sheet"),
    lineColor: cssColor("--ink"),
    clusterBkg: cssColor("--alu"),
    clusterBorder: cssColor("--ink"),
    edgeLabelBackground: cssColor("--cell"),
    noteBkgColor: cssColor("--yellow"),
    noteTextColor: cssColor("--on-bright"),
    ...(theme === "dark" ? darkVariables() : {}),
  },
});

// The import is cached by the module system; initialize() is idempotent.
const loadMermaid = async (theme: Theme) => {
  const {default: mermaid} = await import("mermaid");
  mermaid.initialize(config(theme));
  return mermaid;
};

export type Drawn = {svg: string} | {error: string};

/** `id` starts with "mermaid-" (styles/preview-code.css) and is the drawn SVG's own on the page. */
export const drawMermaid = async (id: string, code: string, theme: Theme): Promise<Drawn> => {
  try {
    const mermaid = await loadMermaid(theme);
    const {svg} = await mermaid.render(id, code);
    return {svg};
  } catch (failure) {
    return {error: failure instanceof Error ? failure.message : String(failure)};
  }
};
