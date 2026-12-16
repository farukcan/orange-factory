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

/**
 * One side of a hunk as code: its lines (without the +/-/space mark) tokenized together, so a
 * multi-line comment or string keeps its state, and the row each line colours. Context lines are on
 * both sides but coloured from the new one (`null` on the old side).
 */
export type DiffSide = {file: string; lines: string[]; rows: (number | null)[]};

export const diffSides = (rows: DiffRow[]): DiffSide[] => {
  const sides: DiffSide[] = [];
  let file = "";
  let hunk: [DiffSide, DiffSide] | null = null;
  for (const [index, row] of rows.entries()) {
    // A lone \r would split the line in two when Monaco tokenizes the side.
    const line = row.text.slice(1).replace(/\r/g, "");
    if (row.kind === "file") {
      // Only the name's end matters (it picks the language): the last word of "diff --git a/x b/x".
      file = row.text.slice(row.text.lastIndexOf(" ") + 1).replace(/"/g, "");
      hunk = null;
    } else if (row.kind === "hunk") {
      hunk = [{file, lines: [], rows: []}, {file, lines: [], rows: []}];
      sides.push(...hunk);
    } else if (hunk !== null && (row.kind === "context" || row.kind === "del")) {
      hunk[0].lines.push(line);
      hunk[0].rows.push(row.kind === "del" ? index : null);
    }
    if (hunk !== null && (row.kind === "context" || row.kind === "add")) {
      hunk[1].lines.push(line);
      hunk[1].rows.push(index);
    }
  }
  return sides;
};
