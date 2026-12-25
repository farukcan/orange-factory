import type {Html, Image, Parent, PhrasingContent, Root} from "mdast";

/**
 * remark plugin: an `<img>` tag in raw HTML (what GitHub writes for a pasted picture) becomes a markdown image.
 * All other HTML stays as it is, shown as text; only `src` and `alt` are read from the tag.
 */

// Comments are matched first, so a tag commented out is not shown.
const COMMENT_OR_IMG = /(<!--[\s\S]*?-->|<img(?=[\s/])(?:"[^"]*"|'[^']*'|[^'">])*>)/i;

/** The image a tag names, or null. DOMParser decodes the attributes; its document runs no script and loads nothing. */
const imageOf = (html: string): Image | null => {
  if (!/^<img/i.test(html)) {
    return null;
  }
  const tag = new DOMParser().parseFromString(html, "text/html").querySelector("img");
  const src = tag?.getAttribute("src") ?? "";
  return tag === null || src === "" ? null : {type: "image", url: src, alt: tag.getAttribute("alt") ?? ""};
};

const pieces = (node: Html): PhrasingContent[] =>
  node.value.split(COMMENT_OR_IMG).filter((part) => part !== "").map((part) => imageOf(part) ?? {type: "html", value: part});

// Recursion follows the markdown's own nesting (lists in quotes in lists…): bounded by the document.
const visit = (node: Parent): void => {
  const isFlow = ["root", "blockquote", "listItem", "footnoteDefinition"].includes(node.type);
  node.children = node.children.flatMap((child): Parent["children"] => {
    if (child.type === "html") {
      const parts = pieces(child);
      if (!parts.some((part) => part.type === "image")) {
        return [child];
      }
      return isFlow ? [{type: "paragraph", children: parts}] : parts;
    }
    if ("children" in child) {
      visit(child);
    }
    return [child];
  });
};

export const remarkHtmlImages = () => (tree: Root): void => visit(tree);
