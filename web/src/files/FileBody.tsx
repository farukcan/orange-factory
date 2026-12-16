import {Empty, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import type {EditorReveal} from "./CodeEditor";
import {LazyEditor} from "./LazyEditor";
import {LazyPreview} from "./preview/LazyPreview";
import type {FileEditor} from "./useFileEditor";

/** A file's content by kind: media in a player, text in the editor or (markdown) rendered. */

type Props = {editor: FileEditor; preview: boolean; reveal: EditorReveal | null; onOpen: (path: string) => void};

export const FileBody = ({editor, preview, reveal, onOpen}: Props) => {
  const {t} = useI18n();
  const view = editor.view;
  if (view === null) {
    return <Loading />;
  }
  switch (view.kind) {
    case "image":
      return <a href={view.url} target="_blank" rel="noreferrer"><img className="file-media" src={view.url} alt={view.path} /></a>;
    case "video":
      return <video className="file-media" src={view.url} controls preload="metadata" />;
    case "audio":
      return <audio src={view.url} controls preload="metadata" />;
    case "binary":
      return <Empty text={t.binaryFile} />;
    case "text":
      return view.tooLarge ? <Empty text={t.tooLarge} /> : (
        <>
          {/* Kept mounted while the preview shows: its undo history survives a look at the result. */}
          <div className="editor-box" hidden={preview}>
            <LazyEditor key={`${view.path}:${editor.docKey}`} path={view.path} initial={editor.text} readOnly={false} reveal={reveal}
              onChange={editor.setText} onSave={() => {
                if (editor.dirty && !editor.busy) {
                  void editor.run({kind: "save"});
                }
              }} />
          </div>
          {preview && <LazyPreview path={view.path} text={editor.text} onOpen={onOpen} />}
        </>
      );
  }
};
