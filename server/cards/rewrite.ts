import {saveFile} from "../files/save.js";
import {readFileView} from "../files/view.js";
import {fail} from "../http.js";

/**
 * Rewrites a card file through the guarded save (backup first), from the version just read: `change`
 * gets the text and returns the new one (the same text writes nothing), or throws to refuse. A write
 * in between is a 409.
 */
export const rewriteCard = async (rel: string, change: (text: string) => string): Promise<void> => {
  const view = await readFileView(rel);
  if (view.text === null || view.version === null) {
    return fail(400, `${rel} is not a text file`);
  }
  const text = change(view.text);
  if (text !== view.text && "conflict" in await saveFile({path: rel, text, baseVersion: view.version})) {
    fail(409, `${rel} changed while it was being written: try again`);
  }
};
