import {cssColor} from "../../theme";

/**
 * What mermaid's base theme gets wrong on a dark ground: fixed black lines and light greys, and scales
 * derived from the near-black node colour. Hues for pie, mindmap, timeline and git, each 4.5:1 under --ink.
 */

const HUES = ["#9c3d17", "#2f5d86", "#2f6844", "#75560f", "#6b4a8c", "#8a3a48", "#256668", "#5a5a66", "#7c4a2a", "#3f4f9a", "#55631f", "#84407a"];

const scale = (name: string, first: number, colors: string[]): Record<string, string> =>
  Object.fromEntries(colors.map((color, index) => [`${name}${index + first}`, color]));

export const darkVariables = (): Record<string, string> => ({
  dropShadow: "none",
  gridColor: cssColor("--control-line"),
  doneTaskBkgColor: cssColor("--fill"),
  doneTaskBorderColor: cssColor("--control-line"),
  activeTaskBkgColor: cssColor("--hunk-bg"),
  activeTaskBorderColor: cssColor("--blue"),
  critBkgColor: cssColor("--del-bg"),
  critBorderColor: cssColor("--red"),
  excludeBkgColor: cssColor("--alu"),
  vertLineColor: cssColor("--blue"),
  taskTextClickableColor: cssColor("--blue"),
  altSectionBkgColor: cssColor("--cell"),
  pieStrokeColor: cssColor("--cell"),
  pieOuterStrokeColor: cssColor("--control-line"),
  pieOpacity: "1",
  ...scale("pie", 1, HUES),
  ...scale("cScale", 0, HUES),
  ...scale("cScaleLabel", 0, HUES.map(() => cssColor("--ink"))),
  branchLabelColor: cssColor("--ink"), // also the mindmap root
  ...scale("git", 0, HUES.slice(0, 8)),
});
