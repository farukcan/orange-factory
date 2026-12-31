import {useState} from "react";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import type {FileEditor} from "./useFileEditor";

/** The Form / Raw switch, revert (asks first) and save of a frontmatter file: cards, agents, skills. */

export type EditTab = "form" | "raw";

type Props = {editor: FileEditor; path: string; tab: EditTab; formDisabled: boolean; primarySave: boolean; onTab: (tab: EditTab) => void};

export const FormRawControls = ({editor, path, tab, formDisabled, primarySave, onTab}: Props) => {
  const {t} = useI18n();
  const show = (next: EditTab): void => {
    editor.settle();
    onTab(next);
  };
  const [reverting, setReverting] = useState(false);
  return (
    <div className="row">
      <span className="mode-toggle" role="group" aria-label={t.viewLabel}>
        <button type="button" className={tab === "form" ? "btn btn-ink" : "btn"} aria-pressed={tab === "form"} disabled={formDisabled}
          onClick={() => show("form")}>{t.tabForm}</button>
        <button type="button" className={tab === "raw" ? "btn btn-ink" : "btn"} aria-pressed={tab === "raw"} onClick={() => show("raw")}>{t.tabRaw}</button>
      </span>
      <button type="button" className="btn" disabled={!editor.dirty || editor.busy} onClick={() => setReverting(true)}>{t.revert}</button>
      <button type="button" className={primarySave ? "btn btn-primary" : "btn"} disabled={!editor.dirty || editor.busy} onClick={() => void editor.run({kind: "save"})}>
        {editor.busy ? t.saving : t.save}
      </button>
      {reverting && (
        <Dialog title={t.revertTitle} confirmLabel={t.revertConfirm} destructive onConfirm={async () => editor.revert()} onClose={() => setReverting(false)}>
          <p>{t.revertBody(path)}</p>
        </Dialog>
      )}
    </div>
  );
};
