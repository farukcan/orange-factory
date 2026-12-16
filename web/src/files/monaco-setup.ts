import * as monaco from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import JsonWorker from "monaco-editor/languages/features/json/json.worker?worker";
import "monaco-editor/features/register.all";
import "monaco-editor/languages/definitions/register.all";
import {getWorker as getJsonWorker, jsonDefaults} from "monaco-editor/languages/features/json/register";

/**
 * Monaco with every editor feature and syntax colouring for every language. JSON has no colouring of
 * its own, so it comes with its language service (worker loaded on the first JSON file); the others
 * (TypeScript, CSS, HTML) stay without one: the panel edits files rather than type-checks them.
 * Themed in the panel's industrial-mono palette.
 */

window.MonacoEnvironment = {getWorker: (_id, label) => label === "json" ? new JsonWorker() : new EditorWorker()};
// tsconfig.json, .vscode/*.json and the like are JSONC: comments and trailing commas there are not errors.
// Schemas are never fetched (no network from the panel), so a `$schema` link is not a warning either.
jsonDefaults.setDiagnosticsOptions({
  ...jsonDefaults.diagnosticsOptions, comments: "ignore", trailingCommas: "ignore", schemaRequest: "ignore",
});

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

/**
 * The language of a file, picked from its name the way the editor picks it, ready to colorize. JSON's
 * tokenizer comes with its language service, set up from a chunk of its own once a JSON model exists:
 * the throwaway model starts that, and the worker getter resolves after it.
 */
export const colorizerLanguage = async (path: string): Promise<string> => {
  const model = monaco.editor.createModel("", undefined, monaco.Uri.file(`/${crypto.randomUUID()}/${path}`));
  const language = model.getLanguageId();
  model.dispose();
  if (language === "json") {
    await getJsonWorker();
  }
  return language;
};

export {monaco};
