/** vs-dark token colours under 4.5:1 on the dark editor or a diff's tinted rows, lifted. */

const LIFTED: Record<string, string[]> = {
  "8cc474": ["comment"],
  "6cb0e6": ["constant", "keyword", "keyword.flow.scss", "metatag.html", "metatag.xml", "tag"],
  "8fb4e8": ["variable.predefined", "tag.class.pug", "tag.id.pug"],
  "b4b3ba": ["delimiter.html", "delimiter.xml", "operator.scss", "operator.swift"],
  "a9bccd": ["operator.sql"],
  "e29bc7": ["regexp"],
  "ff7ae0": ["predefined.sql"],
  "e89a9a": ["annotation", "metatag"],
  "ff9a90": ["string.sql", "invalid"],
};

export const DARK_RULES: {token: string; foreground: string}[] =
  Object.entries(LIFTED).flatMap(([foreground, tokens]) => tokens.map((token) => ({token, foreground})));
