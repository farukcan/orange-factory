/**
 * A unified diff (as `git diff` / `git show` print it) split into typed rows with old and new line
 * numbers. Pure: the rows are built in a local array, one pass. Header lines (index, ---, +++,
 * mode, rename, "Binary files") only come before a file's first hunk; inside a hunk every line is
 * classified by its first character, so a deleted "-- x" line ("--- x") is never read as a header.
 */

export type DiffRowKind = "file" | "meta" | "hunk" | "add" | "del" | "context" | "note";

export type DiffRow = {kind: DiffRowKind; oldLine: number | null; newLine: number | null; text: string};

const HUNK = /^@@@? -(\d+)(?:,\d+)? (?:-\d+(?:,\d+)? )?\+(\d+)(?:,\d+)? @@/;

export const diffRows = (text: string): DiffRow[] => {
  const rows: DiffRow[] = [];
  let oldLine = 0;
  let newLine = 0;
  let inHunk = false;
  for (const line of text.replace(/\n$/, "").split("\n")) {
    const hunk = HUNK.exec(line);
    if (line.startsWith("diff --git ") || line.startsWith("diff --cc ")) {
      inHunk = false;
      rows.push({kind: "file", oldLine: null, newLine: null, text: line});
    } else if (hunk !== null) {
      inHunk = true;
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      rows.push({kind: "hunk", oldLine: null, newLine: null, text: line});
    } else if (!inHunk) {
      rows.push({kind: "meta", oldLine: null, newLine: null, text: line});
    } else if (line.startsWith("+")) {
      rows.push({kind: "add", oldLine: null, newLine: newLine++, text: line});
    } else if (line.startsWith("-")) {
      rows.push({kind: "del", oldLine: oldLine++, newLine: null, text: line});
    } else if (line.startsWith("\\")) {
      rows.push({kind: "note", oldLine: null, newLine: null, text: line});
    } else {
      rows.push({kind: "context", oldLine: oldLine++, newLine: newLine++, text: line});
    }
  }
  return rows;
};
