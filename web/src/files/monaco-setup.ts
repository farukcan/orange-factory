import * as monaco from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import JsonWorker from "monaco-editor/languages/features/json/json.worker?worker";
import "monaco-editor/features/register.all";
import "monaco-editor/languages/definitions/register.all";
import {getWorker as getJsonWorker, jsonDefaults} from "monaco-editor/languages/features/json/register";
import {cssColor, currentTheme, subscribeTheme} from "../theme";
import {DARK_RULES} from "./monaco-dark-rules";

/**
 * Monaco with every editor feature and syntax colouring for every language. JSON has no colouring of
 * its own, so it comes with its language service (worker loaded on the first JSON file); the others
 * (TypeScript, CSS, HTML) stay without one: the panel edits files rather than type-checks them.
 * Themed in the panel's industrial-mono palette, light or dark.
 */

window.MonacoEnvironment = {getWorker: (_id, label) => label === "json" ? new JsonWorker() : new EditorWorker()};
// tsconfig.json, .vscode/*.json and the like are JSONC: comments and trailing commas there are not errors.
// Schemas are never fetched (no network from the panel), so a `$schema` link is not a warning either.
jsonDefaults.setDiagnosticsOptions({
  ...jsonDefaults.diagnosticsOptions, comments: "ignore", trailingCommas: "ignore", schemaRequest: "ignore",
});

export const THEME = "orange-mono";

// Redefined under one name from the CSS tokens on each theme change: open editors follow by themselves.
const defineTheme = (): void => monaco.editor.defineTheme(THEME, {
  base: currentTheme() === "dark" ? "vs-dark" : "vs",
  inherit: true,
  rules: currentTheme() === "dark" ? DARK_RULES : [],
  colors: {
    "editor.background": cssColor("--cell"),
    "editor.foreground": cssColor("--ink"),
    "editorGutter.background": cssColor("--alu"),
    "editorLineNumber.foreground": cssColor("--muted"),
    "editorLineNumber.activeForeground": cssColor("--ink"),
    "editor.lineHighlightBackground": `${cssColor("--ink")}0a`,
    "editor.selectionBackground": `${cssColor("--accent")}47`,
    "editorCursor.foreground": cssColor("--ink"),
    "editor.findMatchHighlightBackground": `${cssColor("--yellow")}73`,
  },
});

defineTheme();
monaco.editor.setTheme(THEME); // colorize() without an editor uses the current theme
subscribeTheme(defineTheme); // for the life of the page, as this module is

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
