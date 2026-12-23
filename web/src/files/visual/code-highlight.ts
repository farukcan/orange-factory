import {HighlightStyle, LanguageDescription, LanguageSupport, StreamLanguage, syntaxHighlighting, type StreamParser} from "@codemirror/language";
import {EditorView} from "@codemirror/view";
import {tags} from "@lezer/highlight";

/**
 * Code blocks of the visual editor: the languages the preview highlights (preview/highlight.ts) plus
 * mermaid, each in a chunk of its own, on the preview's ink panel (styles/preview-code.css). The names
 * are lowercase because picking a language writes its name on the fence.
 */

const stream = (parser: StreamParser<unknown>): LanguageSupport => new LanguageSupport(StreamLanguage.define(parser));

const PLAIN: StreamParser<unknown> = {
  token: (line) => {
    line.skipToEnd();
    return null;
  },
};

export const CODE_LANGUAGES: LanguageDescription[] = [
  {name: "bash", alias: ["sh", "shell", "zsh", "console"], load: async () => stream((await import("@codemirror/legacy-modes/mode/shell")).shell)},
  {name: "css", alias: [], load: async () => (await import("@codemirror/lang-css")).css()},
  {name: "diff", alias: ["patch"], load: async () => stream((await import("@codemirror/legacy-modes/mode/diff")).diff)},
  {name: "html", alias: ["xml", "svg"], load: async () => (await import("@codemirror/lang-html")).html()},
  {name: "javascript", alias: ["js", "jsx", "mjs"], load: async () => (await import("@codemirror/lang-javascript")).javascript({jsx: true})},
  {name: "json", alias: ["jsonc"], load: async () => (await import("@codemirror/lang-json")).json()},
  {name: "markdown", alias: ["md"], load: async () => (await import("@codemirror/lang-markdown")).markdown()},
  {name: "mermaid", alias: [], load: async () => stream(PLAIN)},
  {name: "python", alias: ["py"], load: async () => (await import("@codemirror/lang-python")).python()},
  {name: "typescript", alias: ["ts", "tsx"], load: async () => (await import("@codemirror/lang-javascript")).javascript({jsx: true, typescript: true})},
  {name: "yaml", alias: ["yml"], load: async () => (await import("@codemirror/lang-yaml")).yaml()},
].map((language) => LanguageDescription.of(language));

export const CODE_THEME = [
  EditorView.theme({
    "&, .cm-gutters": {backgroundColor: "var(--code-bg)", color: "var(--code-ink)"},
    ".cm-gutters": {border: "none"},
    ".cm-content": {caretColor: "var(--code-ink)"},
    ".cm-cursor": {borderLeftColor: "var(--code-ink)"},
  }, {dark: true}),
  syntaxHighlighting(HighlightStyle.define([
    {tag: [tags.keyword, tags.bool, tags.null, tags.deleted], color: "#ff7a45"},
    {tag: [tags.string, tags.inserted], color: "#3fd97f"},
    {tag: [tags.number, tags.list], color: "#fab413"},
    {tag: [tags.heading, tags.tagName, tags.function(tags.variableName)], color: "#8fc1ff"},
    {tag: [tags.typeName, tags.className], color: "#ffd480"},
    {tag: [tags.propertyName, tags.attributeName], color: "#c7b8ff"},
    {tag: [tags.comment, tags.quote], color: "#85848d"},
    {tag: [tags.meta, tags.regexp], color: "#ff9e7a"},
  ])),
];
