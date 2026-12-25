import {useRef} from "react";
import type {Card, CardSchema} from "../../../shared/cards";
import {eolOf, splitMarkdown, withBody, withFields} from "../../../shared/markdown";
import {ErrorLine} from "../components/ui";
import type {FileEditor} from "../files/useFileEditor";
import {useSaveKey} from "../files/useSaveKey";
import {useI18n} from "../i18n/context";
import {BodyEditor} from "./BodyEditor";
import {FieldInput} from "./FieldInput";

/**
 * The schema's fields as controls over the frontmatter, then the body; both edit the one file buffer.
 * `choicesFor`: the cards a relation field picks from, null for a plain field. Agents and skills use it too.
 */

type Props = {editor: FileEditor; schema: CardSchema; choicesFor: (field: string) => Card[] | null};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export const CardForm = ({editor, schema, choicesFor}: Props) => {
  const {t} = useI18n();
  const form = useRef<HTMLDivElement>(null);
  const save = (): void => {
    if (editor.dirty && !editor.busy) {
      void editor.run({kind: "save"});
    }
  };
  useSaveKey(form, save);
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
  const extra = Object.keys(data).filter((key) => !(key in schema.properties));
  return (
    <div ref={form} className="card-form">
      <div className="field-grid">
        {Object.entries(schema.properties).map(([name, property]) => (
          <FieldInput key={name} name={name} property={property} value={data[name]}
            choices={choicesFor(name)} note={null} error={null} errorRoom={false} readOnlyHint={t.editInRaw} onTyping={editor.setTyping}
            onChange={(value) => editor.setText((text) => withFields(text, {[name]: value}))} />
        ))}
      </div>
      {extra.length > 0 && <p className="mono-id">{t.fieldsOutsideSchema(extra.join(", "))}</p>}
      <BodyEditor path={path} docKey={`${path}:${editor.docKey}`} text={body} eol={eolOf(editor.text)} place="document" held={editor} merge={withBody}
        onChange={(next) => editor.setText((text) => withBody(text, next))} onSave={save} />
    </div>
  );
};
