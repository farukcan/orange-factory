import {useEffect, useRef} from "react";
import {monaco, THEME} from "./monaco-setup";

/** Two texts side by side, read-only, changes marked (Monaco's diff editor). Loaded lazily like the editor. */

export type DiffEditorProps = {path: string; original: string; modified: string};

export const DiffEditor = ({path, original, modified}: DiffEditorProps) => {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (host.current === null) {
      return undefined;
    }
    const id = crypto.randomUUID();
    const models = {
      original: monaco.editor.createModel(original, undefined, monaco.Uri.file(`/${id}/old/${path}`)),
      modified: monaco.editor.createModel(modified, undefined, monaco.Uri.file(`/${id}/new/${path}`)),
    };
    const editor = monaco.editor.createDiffEditor(host.current, {
      readOnly: true, theme: THEME, automaticLayout: true, minimap: {enabled: false}, scrollBeyondLastLine: false,
      fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 13, lineHeight: 20, wordWrap: "on",
      // As in CodeEditor: Turkish letters are text, not suspicious.
      unicodeHighlight: {nonBasicASCII: false, allowedLocales: {tr: true, en: true}},
    });
    editor.setModel(models);
    return () => {
      editor.dispose();
      models.original.dispose();
      models.modified.dispose();
    };
  }, [path, original, modified]);
  return <div className="code-host" ref={host} />;
};
