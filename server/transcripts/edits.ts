import {transcriptFold} from "./fold.js";
import {blocksOf, type Line} from "./line.js";

/**
 * The files a session edited with its own tools (MD-007), from its transcript. An edit counts once
 * its result came back without an error: a refused one changed nothing. What Bash changed is not seen.
 */

type Edits = {asked: {[toolUseId: string]: string}; done: string[]};

const EDIT_CALL = /"name":"(Edit|Write|MultiEdit|NotebookEdit)"/;

const pathOf = (input: unknown): string | null => {
  const {file_path: file, notebook_path: notebook} = (input ?? {}) as {file_path?: string; notebook_path?: string};
  return file ?? notebook ?? null;
};

const step = (edits: Edits, line: string): Edits => {
  if (EDIT_CALL.test(line)) {
    const calls = blocksOf(JSON.parse(line) as Line).filter((block) => block.type === "tool_use" && EDIT_CALL.test(`"name":"${block.name}"`));
    const asked = calls.flatMap((block) => (block.id === undefined || pathOf(block.input) === null ? [] : [[block.id, pathOf(block.input)]]));
    return {...edits, asked: {...edits.asked, ...Object.fromEntries(asked) as Edits["asked"]}};
  }
  if (!line.includes('"tool_result"')) {
    return edits;
  }
  const results = blocksOf(JSON.parse(line) as Line).filter((block) => block.type === "tool_result" && edits.asked[block.tool_use_id ?? ""] !== undefined);
  const done = results.filter((block) => block.is_error !== true).map((block) => edits.asked[block.tool_use_id ?? ""]);
  const asked = Object.fromEntries(Object.entries(edits.asked).filter(([id]) => !results.some((block) => block.tool_use_id === id)));
  return results.length === 0 ? edits : {asked, done: [...new Set([...edits.done, ...done])]};
};

const readEdits = transcriptFold<Edits>({asked: {}, done: []}, step);

/** Absolute paths, each once, in the order they were first edited. */
export const editedFiles = async (file: string): Promise<string[]> => (await readEdits(file)).done;
