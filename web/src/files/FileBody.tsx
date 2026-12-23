import {useState} from "react";
import {splitMarkdown, withHead} from "../../../shared/markdown";
import {Empty, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import type {EditorReveal} from "./CodeEditor";
import {LazyEditor} from "./LazyEditor";
import type {MarkdownMode} from "./markdown-mode";
import {LazyPreview} from "./preview/LazyPreview";
import type {FileEditor} from "./useFileEditor";
import {VisualBody} from "./VisualBody";

/** A file's content by kind: media in a player, text in the editor or (markdown) rendered or edited visually. */

const VisualFile = ({editor, path, onSave}: {editor: FileEditor; path: string; onSave: () => void}) => {
  // Split once: with the edits in, a file without frontmatter may begin like one that has it.
  const [{head, body}] = useState(() => {
    const split = splitMarkdown(editor.text);
    return {head: editor.text.slice(0, editor.text.length - split.body.length), body: split.body};
  });
  return <VisualBody path={path} body={body} hold={editor.hold} merge={(_text, next) => withHead(head, next)} onSave={onSave} />;
};

type Props = {editor: FileEditor; mode: MarkdownMode; reveal: EditorReveal | null; onOpen: (path: string) => void};

export const FileBody = ({editor, mode, reveal, onOpen}: Props) => {
  const {t} = useI18n();
  const view = editor.view;
  if (view === null) {
    return <Loading />;
  }
  const docKey = `${view.path}:${editor.docKey}`;
  const save = (): void => {
    if (editor.dirty && !editor.busy) {
      void editor.run({kind: "save"});
    }
  };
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
          {mode === "visual" ? <div className="editor-box"><VisualFile key={docKey} editor={editor} path={view.path} onSave={save} /></div> : (
            // Kept mounted while the preview shows: its undo history survives a look at the result.
            <div className="editor-box" hidden={mode === "preview"}>
              <LazyEditor key={docKey} path={view.path} initial={editor.text} readOnly={false} reveal={reveal} onChange={editor.setText} onSave={save} />
            </div>
          )}
          {mode === "preview" && <LazyPreview path={view.path} text={editor.text} onOpen={onOpen} />}
        </>
      );
  }
};
