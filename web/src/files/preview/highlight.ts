import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import diff from "highlight.js/lib/languages/diff";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import markdown from "highlight.js/lib/languages/markdown";
import python from "highlight.js/lib/languages/python";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

/** highlight.js core with the languages docs and cards mostly fence, instead of the ~190-language bundle. */

const LANGUAGES = {bash, css, diff, javascript, json, markdown, python, typescript, xml, yaml};

for (const [name, language] of Object.entries(LANGUAGES)) {
  hljs.registerLanguage(name, language);
}

// A Map, not an object literal: a fence tagged "constructor" must not find Object.prototype members.
const ALIASES = new Map<string, string>(Object.entries({
  tsx: "typescript", ts: "typescript", jsx: "javascript", js: "javascript", mjs: "javascript",
  sh: "bash", shell: "bash", zsh: "bash", console: "bash", jsonc: "json", yml: "yaml",
  html: "xml", svg: "xml", md: "markdown", py: "python",
}));

/** Highlighted HTML (escaped by highlight.js), or null for a language it does not know. */
export const highlighted = (code: string, lang: string | null): string | null => {
  const name = lang === null ? null : ALIASES.get(lang.toLowerCase()) ?? lang.toLowerCase();
  return name !== null && hljs.getLanguage(name) !== undefined ? hljs.highlight(code, {language: name, ignoreIllegals: true}).value : null;
};
