import {useState} from "react";
import {LazyEditor} from "../files/LazyEditor";
import {openingMode, rememberMode, type MarkdownMode, type ModePlace} from "../files/markdown-mode";
import {LazyPreview} from "../files/preview/LazyPreview";
import {ModeToggle} from "../files/preview/ModeToggle";
import type {HeldEdits} from "../files/useHeldEdits";
import {VisualBody} from "../files/VisualBody";

/** A markdown body edited visually, rendered or as source, in the card form and the new card dialog. A new `docKey` starts the editor over from `text`. */

type Props = {
  path: string;
  docKey: string;
  text: string;
  eol: string; // the file's line ending, for a body that has none
  place: ModePlace;
  held: HeldEdits;
  merge: (text: string, body: string) => string; // the text `held` keeps, with this body in it
  onChange: (text: string) => void;
  onSave: () => void;
};

export const BodyEditor = ({path, docKey, text, eol, place, held, merge, onChange, onSave}: Props) => {
  const [mode, setMode] = useState(() => openingMode(path, place));
  const show = (next: MarkdownMode): void => {
    held.settle();
    rememberMode(place, next);
    setMode(next);
  };
  return (
    <>
      <div className="spread body-bar">
        <p className="label" lang="en">body</p>
        <ModeToggle path={path} mode={mode} onChange={show} />
      </div>
      {mode === "visual" ? (
        <div className="editor-box grow"><VisualBody key={docKey} path={path} body={text} eol={eol} hold={held.hold} merge={merge} onSave={onSave} /></div>
      ) : (
        // Kept mounted while the preview shows: its undo history survives a look at the result.
        <div className="editor-box grow" hidden={mode === "preview"}>
          <LazyEditor key={docKey} path="body.md" initial={text} eol={eol} readOnly={false} grows reveal={null} onChange={onChange} onSave={onSave} />
        </div>
      )}
      {mode === "preview" && <LazyPreview path={path} text={text} onOpen={null} />}
    </>
  );
};
