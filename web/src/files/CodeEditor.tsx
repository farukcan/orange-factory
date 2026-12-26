import {useEffect, useRef, useState} from "react";
import {growWithText} from "./grow-editor";
import {monaco, THEME, wraps} from "./monaco-setup";
import {centreLine} from "./page-scroll";

/**
 * Monaco in a React component. Uncontrolled: it starts from `initial` and reports every change; to
 * show a different document the parent remounts it with a new `key`. ⌘S / Ctrl+S saves. Loaded
 * lazily (LazyEditor) so pages without an editor never download Monaco. A new `reveal` object
 * selects its place and scrolls to it, the page too (a remounted editor selects it again rather than start at the top).
 */

/** A place in the document: 1-based line and column in UTF-16 units, as Monaco counts. */
export type EditorReveal = {line: number; column: number; length: number};

export type CodeEditorProps = {
  path: string;
  initial: string;
  eol: string; // the file's line ending, for a document that has none
  readOnly: boolean;
  grows: boolean; // as tall as its text, instead of filling its box
  reveal: EditorReveal | null;
  onChange: (text: string) => void;
  onSave: () => void;
};

export const CodeEditor = ({path, initial, eol, readOnly, grows, reveal, onChange, onSave}: CodeEditorProps) => {
  const box = useRef<HTMLDivElement>(null);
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
    if (box.current === null || host.current === null) {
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
    // Not addCommand: its binding holds in every Monaco on the page, the last one winning, even after disposal.
    const saveKey = editor.addAction({
      id: "of.save", label: "Save", keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS], run: () => callbacks.current.onSave(),
    });
    const changes = model.onDidChangeContent(() => callbacks.current.onChange(model.getValue()));
    const stopGrowing = grows ? growWithText(editor, host.current, box.current) : null;
    shown.current = editor;
    return () => {
      shown.current = null;
      stopGrowing?.();
      changes.dispose();
      saveKey.dispose();
      editor.dispose();
      model.dispose();
    };
  }, [doc, docEol, path, readOnly, grows]);
  useEffect(() => {
    const editor = shown.current;
    if (host.current === null || editor === null || reveal === null) {
      return;
    }
    const range = new monaco.Range(reveal.line, reveal.column, reveal.line, reveal.column + reveal.length);
    editor.layout(); // the box may have just come out of `hidden` (markdown preview): measure it before centring
    editor.revealRangeInCenter(range);
    centreLine(editor, host.current, range.getStartPosition());
    editor.setSelection(range);
    editor.focus();
  }, [reveal]);
  return <div className="code-box" ref={box}><div className="code-host" ref={host} /></div>;
};
