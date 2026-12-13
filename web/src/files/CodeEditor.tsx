import {useEffect, useRef, useState} from "react";
import {monaco, THEME, wraps} from "./monaco-setup";

/**
 * Monaco in a React component. Uncontrolled: it starts from `initial` and reports every change; to
 * show a different document the parent remounts it with a new `key`. ⌘S / Ctrl+S saves. Loaded
 * lazily (LazyEditor) so pages without an editor never download Monaco.
 */

export type CodeEditorProps = {
  path: string;
  initial: string;
  readOnly: boolean;
  onChange: (text: string) => void;
  onSave: () => void;
};

export const CodeEditor = ({path, initial, readOnly, onChange, onSave}: CodeEditorProps) => {
  const host = useRef<HTMLDivElement>(null);
  const callbacks = useRef({onChange, onSave});
  // The first document only: later ones arrive through a remount.
  const [doc] = useState(initial);
  useEffect(() => {
    callbacks.current = {onChange, onSave};
  });
  useEffect(() => {
    if (host.current === null) {
      return undefined;
    }
    // A unique URI per editor (a file and its backup may be open at once); the extension picks the language.
    const model = monaco.editor.createModel(doc, undefined, monaco.Uri.file(`/${crypto.randomUUID()}/${path}`));
    const editor = monaco.editor.create(host.current, {
      model, readOnly, theme: THEME, automaticLayout: true, minimap: {enabled: false}, scrollBeyondLastLine: false,
      fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 13, lineHeight: 20, wordWrap: wraps(path) ? "on" : "off",
      // Turkish letters (ı, ş, ğ) are text here, not suspicious; look-alikes from other scripts still show.
      unicodeHighlight: {nonBasicASCII: false, allowedLocales: {tr: true, en: true}},
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => callbacks.current.onSave());
    const changes = model.onDidChangeContent(() => callbacks.current.onChange(model.getValue()));
    return () => {
      changes.dispose();
      editor.dispose();
      model.dispose();
    };
  }, [doc, path, readOnly]);
  return <div className="code-host" ref={host} />;
};
