import {useRef} from "react";
import {eolOf} from "../../../shared/markdown";
import {Empty, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import {ZoomButton} from "../lightbox/ZoomButton";
import type {EditorReveal} from "./CodeEditor";
import {LazyEditor} from "./LazyEditor";
import {isMarkdown, type MarkdownMode} from "./markdown-mode";
import {LazyPreview} from "./preview/LazyPreview";
import type {FileEditor} from "./useFileEditor";
import {useSaveKey} from "./useSaveKey";
import {VisualFile} from "./VisualFile";

/** A file's content by kind: media in a player, text in the editor or (markdown) rendered or edited visually. */

type Props = {editor: FileEditor; mode: MarkdownMode; reveal: EditorReveal | null; onOpen: (path: string) => void};

export const FileBody = ({editor, mode, reveal, onOpen}: Props) => {
  const {t} = useI18n();
  const source = useRef<HTMLDivElement>(null);
  const save = (): void => {
    if (editor.dirty && !editor.busy) {
      void editor.run({kind: "save"});
    }
  };
  useSaveKey(source, save); // the visual editor has its own
  const view = editor.view;
  if (view === null) {
    return <Loading />;
  }
  const docKey = `${view.path}:${editor.docKey}`;
  switch (view.kind) {
    case "image":
      return (
        <ZoomButton pictures={[{url: view.url, alt: "", name: view.path}]} index={0}>
          <img className="file-media" src={view.url} alt={view.path} />
        </ZoomButton>
      );
    case "video":
      return <video className="file-media" src={view.url} controls preload="metadata" />;
    case "audio":
      return <audio src={view.url} controls preload="metadata" />;
    case "binary":
      return <Empty text={t.binaryFile} />;
    case "text":
      return view.tooLarge ? <Empty text={t.tooLarge} /> : (
        <>
          {mode === "visual" ? <VisualFile key={docKey} editor={editor} path={view.path} onSave={save} /> : (
            // Kept mounted while the preview shows: its undo history survives a look at the result.
            <div className={isMarkdown(view.path) ? "editor-box grow" : "editor-box"} ref={source} hidden={mode === "preview"}>
              <LazyEditor key={docKey} path={view.path} initial={editor.text} eol={eolOf(editor.text)} readOnly={false} grows={isMarkdown(view.path)} reveal={reveal} onChange={editor.setText} onSave={save} />
            </div>
          )}
          {mode === "preview" && <LazyPreview path={view.path} text={editor.text} onOpen={onOpen} />}
        </>
      );
  }
};
