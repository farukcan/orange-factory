import {useEffect, useState} from "react";
import {diffSides, type DiffRow} from "./diff-lines";

/**
 * Monaco's syntax colours for a diff's code lines: HTML per row index, escaped by Monaco. Monaco
 * loads in the background, so the diff shows plain until then; files of no known language stay plain.
 */

export type DiffColors = {html: ReadonlyMap<number, string>; error: string | null};

type Colored = DiffColors & {rows: DiffRow[]};

const PLAIN: DiffColors = {html: new Map(), error: null};

// Monaco's colorize takes time growing with the square of a text's lines, so a side goes in chunks;
// a comment or string open across a chunk's edge restarts there.
const CHUNK = 1000;

const colorize = async (rows: DiffRow[]): Promise<ReadonlyMap<number, string>> => {
  const {monaco, colorizerLanguage} = await import("../files/monaco-setup");
  const html = new Map<number, string>();
  for (const side of diffSides(rows)) {
    const language = await colorizerLanguage(side.file);
    for (let start = 0; language !== "plaintext" && start < side.lines.length; start += CHUNK) {
      const code = await monaco.editor.colorize(side.lines.slice(start, start + CHUNK).join("\n"), language, {tabSize: 4});
      // Monaco writes every space as U+00A0: plain ones let a long line wrap between words.
      const lines = code.replace(/ /g, " ").split("<br/>");
      side.rows.slice(start, start + CHUNK).forEach((row, line) => row !== null && html.set(row, lines[line] ?? ""));
    }
  }
  return html;
};

export const useDiffColors = (rows: DiffRow[]): DiffColors => {
  const [colored, setColored] = useState<Colored | null>(null);
  useEffect(() => {
    let live = true;
    colorize(rows).then(
      (html) => live && setColored({rows, html, error: null}),
      (failure: unknown) => live && setColored({rows, html: new Map(), error: failure instanceof Error ? failure.message : String(failure)}),
    );
    return () => {
      live = false;
    };
  }, [rows]);
  // Colours of an older diff never land on this one's rows.
  return colored !== null && colored.rows === rows ? colored : PLAIN;
};
