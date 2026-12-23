import {useEffect, useState} from "react";
import type {CardSchema} from "../../../shared/cards";
import {CardForm} from "../cards/CardForm";
import {ErrorLine, Loading} from "../components/ui";
import {ConflictNotice} from "../files/ConflictNotice";
import {FileBody} from "../files/FileBody";
import {FormRawControls, type EditTab} from "../files/FormRawControls";
import {useFileEditor} from "../files/useFileEditor";
import {dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {useLeaveGuard} from "../router";

/** An agent file or a SKILL.md like a card: the frontmatter as a form and the body, or the whole file raw. */

type Props = {path: string; schema: CardSchema; onDirtyChange: (dirty: boolean) => void};

export const FrontmatterEditor = ({path, schema, onDirtyChange}: Props) => {
  const {t} = useI18n();
  const editor = useFileEditor(path);
  const [tab, setTab] = useState<EditTab>("form");
  useLeaveGuard(editor.dirty ? t.unsavedBody(path) : null);
  useEffect(() => onDirtyChange(editor.dirty), [editor.dirty, onDirtyChange]);
  if (editor.loadError !== null) {
    return <ErrorLine error={editor.loadError} />;
  }
  if (editor.view === null) {
    return <Loading />;
  }
  return (
    <div className="file-viewer">
      <div className="file-bar">
        <div>
          <p className="file-path">{path}</p>
          <p className="mono-id">{dateTime(editor.view.modifiedAt, t.locale)}</p>
        </div>
        <FormRawControls editor={editor} path={path} tab={tab} formDisabled={false} onTab={setTab} />
      </div>
      <ConflictNotice editor={editor} />
      <ErrorLine error={editor.actionError} />
      {editor.notice !== null && <p className="notice">{editor.notice}</p>}
      {tab === "form" ? <CardForm editor={editor} schema={schema} choicesFor={() => null} />
        : <FileBody editor={editor} mode="source" reveal={null} onOpen={() => undefined /* the raw tab is always the source */} />}
    </div>
  );
};
