import {useRef} from "react";
import {LazyVisualEditor} from "./LazyEditor";
import type {HeldEdits} from "./useHeldEdits";
import type {VisualEditorHandle} from "./visual/VisualEditor";

/** The visual editor on a body whose text lives in its owner: it holds the edits until asked, and ⌘S / Ctrl+S saves. */

type Props = {
  path: string;
  body: string; // where it starts from; another document is a remount with a new `key`
  eol: string; // the file's line ending, for a body that has none
  hold: HeldEdits["hold"];
  merge: (text: string, body: string) => string; // the owner's text with this body in it
  onSave: () => void;
};

export const VisualBody = ({path, body, eol, hold, merge, onSave}: Props) => {
  const editor = useRef<VisualEditorHandle>(null);
  const write = (text: string): string => {
    if (editor.current === null) {
      throw new Error(`the visual editor of ${path} is closed: its edits cannot be read`);
    }
    return merge(text, editor.current.take());
  };
  return (
    <div className="visual-body" onKeyDown={(event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        onSave();
      }
    }}>
      <LazyVisualEditor ref={editor} path={path} initial={body} eol={eol} onDirty={(dirty) => hold(dirty ? write : null)} />
    </div>
  );
};
