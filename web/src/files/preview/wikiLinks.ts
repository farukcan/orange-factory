import type {Parent, PhrasingContent, Root, Text} from "mdast";
import {WIKI_LINK} from "../../../../shared/cards";

/**
 * remark plugin: `[[SPEC-012]]` in prose becomes a link to that card's page (`#/card/SPEC-012`).
 * Code spans and fences are other node types, so ids written there stay text.
 */

const linked = (node: Text): PhrasingContent[] => {
  const parts: PhrasingContent[] = [];
  let last = 0;
  for (const match of node.value.matchAll(WIKI_LINK)) {
    parts.push({type: "text", value: node.value.slice(last, match.index)},
      {type: "link", url: `#/card/${match[1]}`, children: [{type: "text", value: match[1]}]});
    last = match.index + match[0].length;
  }
  return last === 0 ? [node] : [...parts, {type: "text", value: node.value.slice(last)}];
};

// Recursion follows the markdown's own nesting (lists in quotes in lists…): bounded by the document.
const visit = (node: Parent): void => {
  node.children = node.children.flatMap((child): Parent["children"] => {
    if (child.type === "text") {
      return linked(child);
    }
    if ("children" in child && child.type !== "link") {
      visit(child);
    }
    return [child];
  });
};

export const remarkWikiLinks = () => (tree: Root): void => visit(tree);
