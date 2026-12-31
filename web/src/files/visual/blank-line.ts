import type {Nodes, Paragraph, Parents} from "mdast";
import type {State} from "mdast-util-to-markdown";

const isEmpty = (node: Nodes): boolean =>
  node.type === "paragraph" && node.children.length === 1 && node.children[0]!.type === "html" && node.children[0]!.value === "<br />";

// Milkdown writes an empty paragraph as "<br />", which the preview shows as text. Only one between top-level
// blocks, or after other content of a footnote, can go: an empty task ("- [ ]") would read back as text, a
// footnote that starts with a blank line loses the rest, and two lists without it read back as one
// (`bulletLastUsed` is set right after a list).
export const isBlankLine = (node: Paragraph, parent: Parents | undefined, {bulletLastUsed}: State): boolean => {
  if (!isEmpty(node)) {
    return false;
  }
  if (parent?.type === "footnoteDefinition") {
    const index = parent.children.indexOf(node);
    return index > 0 && (bulletLastUsed === undefined || parent.children.slice(index + 1).find((next) => !isEmpty(next))?.type !== "list");
  }
  return parent?.type === "root" && bulletLastUsed === undefined;
};
