import {splitMarkdown} from "../../../../shared/markdown";

/** A markdown file as its link's preview shows it. Pure. */

// A heading on the first non-blank line.
const LEADING_H1 = /^\s*#[ \t]+(.+?)[ \t]*(?:\r?\n|$)/;

// A glance: rendering a whole large file freezes the page. The second limit is for a file with few line breaks.
const MAX_LINES = 30;
const MAX_CHARS = 4000;

// The leading line break: the preview splits frontmatter off again, and a body may open with a "---" rule.
const firstLines = (body: string): string => `\n${body.split("\n", MAX_LINES).join("\n").slice(0, MAX_CHARS)}`;

/** Title: the frontmatter's, else the opening heading (then left out of the body), else the file's name. */
export const peekDoc = (path: string, text: string): {title: string; body: string} => {
  const {frontmatter, body} = splitMarkdown(text);
  const data = frontmatter.kind === "data" ? frontmatter.data : null;
  if (typeof data === "object" && data !== null && "title" in data && typeof data.title === "string" && data.title !== "") {
    return {title: data.title, body: firstLines(body)};
  }
  const heading = LEADING_H1.exec(body);
  return heading === null ? {title: path.slice(path.lastIndexOf("/") + 1), body: firstLines(body)}
    : {title: heading[1], body: firstLines(body.slice(heading[0].length))};
};
