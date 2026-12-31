import type {Nodes, Paragraph, Parents} from "mdast";
import type {Join} from "mdast-util-to-markdown";

const isEmpty = (node: Nodes): boolean =>
  node.type === "paragraph" && node.children.length === 1 && node.children[0]!.type === "html" && node.children[0]!.value === "<br />";

// Milkdown writes an empty paragraph as "<br />", which the preview shows as text. It can go between top-level
// blocks, and after other content of a quote or a footnote: an empty task ("- [ ]") would read back as text, a
// footnote that starts with a blank line loses the rest, and two lists without it read back as one
// and an indented HTML block would join the last item.
export const isBlankLine = (node: Paragraph, parent: Parents | undefined): boolean => {
  if (!isEmpty(node) || (parent?.type !== "root" && parent?.type !== "blockquote" && parent?.type !== "footnoteDefinition")) {
    return false;
  }
  const index = parent.children.indexOf(node);
  const next = parent.children.slice(index + 1).find((sibling) => !isEmpty(sibling));
  // Milkdown keeps a block of HTML in a paragraph.
  const start = next?.type === "paragraph" ? next.children[0] : next;
  const joinsList = next?.type === "list" || (start?.type === "html" && /^\s/.test(start.value));
  return (parent.type === "root" || index > 0) && (parent.children[index - 1]?.type !== "list" || !joinsList);
};

// The blank lines around a dropped paragraph would make a list before it loose inside a quote or a footnote,
// so nothing goes after it, nor before it at the end of its parent (-1: not even a line ending).
export const joinBlankLine: Join = (left, right, parent) => {
  if (parent.type === "root") {
    return undefined;
  }
  const dropped = (node: Nodes): boolean => node.type === "paragraph" && isBlankLine(node, parent as Parents);
  const endsParent = (): boolean => (parent.children as Nodes[]).slice((parent.children as Nodes[]).indexOf(right) + 1).every(isEmpty);
  return dropped(left) || (dropped(right) && endsParent()) ? -1 : undefined;
};
