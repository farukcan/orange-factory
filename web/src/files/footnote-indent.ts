import {gfmFootnote} from "micromark-extension-gfm-footnote";
import type {Processor} from "unified";
import type {Construct, Resolver} from "micromark-util-types";

const FOOTNOTE_START = 91; // "["

// The reader steps over a "linePrefix" where it looks for the blank lines after a list, but stops at the
// footnote's own indent: it took a blank line after a list for one inside its last item.
const asLinePrefix: Resolver = (events) => {
  for (const [, token] of events) {
    if (token.type === "gfmFootnoteDefinitionIndent") {
      token.type = "linePrefix";
    }
  }
  return events;
};

/** remark plugin, after GFM: lists in a footnote are read tight or loose as they are elsewhere. */
export function remarkFootnoteIndent(this: Processor): void {
  const definition = gfmFootnote().document![FOOTNOTE_START] as Construct;
  const data = this.data();
  data.micromarkExtensions = [...(data.micromarkExtensions ?? []), {document: {[FOOTNOTE_START]: {...definition, resolveAll: asLinePrefix}}}];
}
