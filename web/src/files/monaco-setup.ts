import * as monaco from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import "monaco-editor/features/register.all";
import "monaco-editor/languages/definitions/register.all";

/**
 * Monaco with every editor feature and syntax colouring for every language, but no language
 * services (TypeScript, JSON, CSS workers): one small worker, and the panel edits files rather than
 * type-checks them. Themed in the panel's industrial-mono palette.
 */

window.MonacoEnvironment = {getWorker: () => new EditorWorker()};

export const THEME = "orange-mono";

monaco.editor.defineTheme(THEME, {
  base: "vs",
  inherit: true,
  rules: [],
  colors: {
    "editor.background": "#f6f8f7",
    "editor.foreground": "#0f0e12",
    "editorGutter.background": "#e5e5e5",
    "editorLineNumber.foreground": "#4d4d4d",
    "editorLineNumber.activeForeground": "#0f0e12",
    "editor.lineHighlightBackground": "#0f0e120a",
    "editor.selectionBackground": "#f05a2447",
    "editorCursor.foreground": "#0f0e12",
    "editor.findMatchHighlightBackground": "#fab41373",
  },
});

/** Prose wraps; code keeps its lines. */
export const wraps = (path: string): boolean => /\.(md|markdown|mdx|txt)$/i.test(path) || !/\.[^/]+$/.test(path);

export {monaco};
