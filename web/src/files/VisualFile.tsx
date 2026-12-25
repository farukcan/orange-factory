import {useEffect, useRef, useState} from "react";
import {eolOf, splitMarkdown} from "../../../shared/markdown";
import {messageOf} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {fileText, hasRows, openedFile, valuesOf, withChange, type OpenedFile} from "./properties";
import {PropertyRows} from "./PropertyRows";
import type {FileEditor} from "./useFileEditor";
import {VisualBody} from "./VisualBody";

/**
 * A markdown file edited as it looks: its frontmatter as rows, its body in the visual editor. Split once: with
 * the edits in, a file without frontmatter may begin like one that has it.
 */

export const VisualFile = ({editor, path, onSave}: {editor: FileEditor; path: string; onSave: () => void}) => {
  const {t} = useI18n();
  const [frontmatter] = useState(() => splitMarkdown(editor.text).frontmatter);
  const [file, setFile] = useState(() => openedFile(editor.text));
  // The body editor holds on to an old `merge`: read here, it still writes under the newest properties.
  const latest = useRef({file, onSave});
  useEffect(() => {
    latest.current.onSave = onSave;
  });
  const [refused, setRefused] = useState<string | null>(null);
  const update = (next: OpenedFile): string => {
    const text = fileText(next); // first: a change that cannot be written must not stay
    latest.current.file = next;
    setFile(next);
    return text;
  };
  const change = (name: string, value: unknown): void => {
    try {
      editor.setText(update(withChange(latest.current.file, name, value)));
      setRefused(null);
    } catch (error) {
      setRefused(messageOf(error)); // e.g. another field refers to this one (&x, *x)
    }
  };
  return (
    <>
      {hasRows(frontmatter) ? (
        <PropertyRows path={path} values={valuesOf(file)} onSave={() => latest.current.onSave()} onChange={change} onTyping={editor.setTyping} />
      ) : <ErrorLine error={`${frontmatter.kind === "invalid" ? t.frontmatterInvalid(frontmatter.error) : t.frontmatterNotMap} · ${t.fixInSource}`} />}
      <ErrorLine error={refused === null ? null : `${t.propertyRefused(refused)} · ${t.editInSource}`} />
      <div className="editor-box grow">
        <VisualBody path={path} body={file.body} eol={eolOf(editor.text)} hold={editor.hold} merge={(_text, body) => update({...latest.current.file, body})} onSave={onSave} />
      </div>
    </>
  );
};
