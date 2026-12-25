import {useEffect, useRef, useState} from "react";
import {monaco, THEME, wraps} from "./monaco-setup";

/**
 * Monaco in a React component. Uncontrolled: it starts from `initial` and reports every change; to
 * show a different document the parent remounts it with a new `key`. ⌘S / Ctrl+S saves. Loaded
 * lazily (LazyEditor) so pages without an editor never download Monaco. A new `reveal` object
 * selects its place and scrolls to it (a remounted editor selects it again rather than start at the top).
 */

/** A place in the document: 1-based line and column in UTF-16 units, as Monaco counts. */
export type EditorReveal = {line: number; column: number; length: number};

export type CodeEditorProps = {
  path: string;
  initial: string;
  eol: string; // the file's line ending, for a document that has none
  readOnly: boolean;
  reveal: EditorReveal | null;
  onChange: (text: string) => void;
  onSave: () => void;
};

export const CodeEditor = ({path, initial, eol, readOnly, reveal, onChange, onSave}: CodeEditorProps) => {
  const host = useRef<HTMLDivElement>(null);
  const shown = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const callbacks = useRef({onChange, onSave});
  // The first document only: later ones arrive through a remount.
  const [doc] = useState(initial);
  const [docEol] = useState(eol);
  useEffect(() => {
    callbacks.current = {onChange, onSave};
  });
  useEffect(() => {
    if (host.current === null) {
      return undefined;
    }
    // A unique URI per editor (a file and its backup may be open at once); the extension picks the language.
    const model = monaco.editor.createModel(doc, undefined, monaco.Uri.file(`/${crypto.randomUUID()}/${path}`));
    if (model.getLineCount() === 1) {
      // Without a line break to go by, Monaco would take the operating system's.
      model.setEOL(docEol === "\r\n" ? monaco.editor.EndOfLineSequence.CRLF : monaco.editor.EndOfLineSequence.LF);
    }
    const editor = monaco.editor.create(host.current, {
      model, readOnly, theme: THEME, automaticLayout: true, minimap: {enabled: false}, scrollBeyondLastLine: false,
      fontFamily: "'IBM Plex Mono', ui-monospace, monospace", fontSize: 13, lineHeight: 20, wordWrap: wraps(path) ? "on" : "off",
      fixedOverflowWidgets: true, // a scrolling dialog around the editor would cut its suggestion list
      // Turkish letters (ı, ş, ğ) are text here, not suspicious; look-alikes from other scripts still show.
      unicodeHighlight: {nonBasicASCII: false, allowedLocales: {tr: true, en: true}},
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => callbacks.current.onSave());
    const changes = model.onDidChangeContent(() => callbacks.current.onChange(model.getValue()));
    shown.current = editor;
    return () => {
      shown.current = null;
      changes.dispose();
      editor.dispose();
      model.dispose();
    };
  }, [doc, docEol, path, readOnly]);
  useEffect(() => {
    const editor = shown.current;
    if (editor === null || reveal === null) {
      return;
    }
    const range = new monaco.Range(reveal.line, reveal.column, reveal.line, reveal.column + reveal.length);
    editor.layout(); // the box may have just come out of `hidden` (markdown preview): measure it before centring
    editor.setSelection(range);
    editor.revealRangeInCenter(range);
    editor.focus();
  }, [reveal]);
  return <div className="code-host" ref={host} />;
};
