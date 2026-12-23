import {useState} from "react";
import {LazyEditor} from "../files/LazyEditor";
import {LazyPreview} from "../files/preview/LazyPreview";
import {ModeToggle} from "../files/preview/ModeToggle";

/** A markdown body as source or rendered, in the card form and the new card dialog. A new `docKey` starts the editor over from `text`. */

type Props = {path: string; docKey: string; text: string; opensRendered: boolean; onChange: (text: string) => void; onSave: () => void};

export const BodyEditor = ({path, docKey, text, opensRendered, onChange, onSave}: Props) => {
  const [preview, setPreview] = useState(opensRendered);
  return (
    <>
      <div className="spread">
        <p className="label" lang="en">body</p>
        <ModeToggle preview={preview} onChange={setPreview} />
      </div>
      {/* Kept mounted while the preview shows: its undo history survives a look at the result. */}
      <div className="editor-box short" hidden={preview}>
        <LazyEditor key={docKey} path="body.md" initial={text} readOnly={false} reveal={null} onChange={onChange} onSave={onSave} />
      </div>
      {preview && <LazyPreview path={path} text={text} onOpen={null} />}
    </>
  );
};
