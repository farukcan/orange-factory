import {useState} from "react";
import type {CardClass, CardIndex, CardSchema} from "../../../shared/cards";
import {splitMarkdown, withBody, withFields} from "../../../shared/markdown";
import {ErrorLine} from "../components/ui";
import {LazyEditor} from "../files/LazyEditor";
import {ModeToggle} from "../files/preview/ModeToggle";
import {LazyPreview} from "../files/preview/LazyPreview";
import type {FileEditor} from "../files/useFileEditor";
import {useI18n} from "../i18n/context";
import {FieldInput} from "./FieldInput";

/** The schema's fields as controls over the frontmatter, then the body; both edit the one file buffer. */

type Props = {editor: FileEditor; cls: CardClass; schema: CardSchema; index: CardIndex};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export const CardForm = ({editor, cls, schema, index}: Props) => {
  const {t} = useI18n();
  const [preview, setPreview] = useState(true); // the body opens rendered; Source to edit it
  const path = editor.view?.path ?? "";
  const {frontmatter, body} = splitMarkdown(editor.text);
  if (frontmatter.kind === "invalid") {
    return <ErrorLine error={`${t.frontmatterInvalid(frontmatter.error)} · ${t.editInRaw}`} />;
  }
  // A list or a scalar cannot take fields (withFields would throw mid-render): only the Raw tab can fix it.
  if (frontmatter.kind === "data" && frontmatter.data !== null && !isRecord(frontmatter.data)) {
    return <ErrorLine error={`${t.frontmatterNotMap} · ${t.editInRaw}`} />;
  }
  const data = frontmatter.kind === "data" && isRecord(frontmatter.data) ? frontmatter.data : {};
  const relations = cls.settings?.relations ?? {};
  const extra = Object.keys(data).filter((key) => !(key in schema.properties));
  const save = (): void => {
    if (editor.dirty && !editor.busy) {
      void editor.run({kind: "save"});
    }
  };
  return (
    <div className="card-form">
      <div className="field-grid">
        {Object.entries(schema.properties).map(([name, property]) => (
          <FieldInput key={name} name={name} property={property} value={data[name]}
            choices={name in relations ? index.cards.filter((card) => card.classPath === relations[name]) : null}
            onChange={(value) => editor.setText((text) => withFields(text, {[name]: value}))} />
        ))}
      </div>
      {extra.length > 0 && <p className="mono-id">{t.fieldsOutsideSchema(extra.join(", "))}</p>}
      <div className="spread">
        <p className="label" lang="en">body</p>
        <ModeToggle preview={preview} onChange={setPreview} />
      </div>
      {/* Kept mounted while the preview shows: its undo history survives a look at the result. */}
      <div className="editor-box short" hidden={preview}>
        <LazyEditor key={`${path}:${editor.docKey}`} path="body.md" initial={body} readOnly={false}
          onChange={(next) => editor.setText((text) => withBody(text, next))} onSave={save} />
      </div>
      {preview && <LazyPreview path={path} text={body} onOpen={null} />}
    </div>
  );
};
