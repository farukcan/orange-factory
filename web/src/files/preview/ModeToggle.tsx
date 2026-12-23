import {useI18n} from "../../i18n/context";
import {modesOf, type MarkdownMode} from "../markdown-mode";

/** The visual editor, the rendered view or the source of a markdown file. */

type Props = {path: string; mode: MarkdownMode; onChange: (mode: MarkdownMode) => void};

export const ModeToggle = ({path, mode, onChange}: Props) => {
  const {t} = useI18n();
  const labels: Record<MarkdownMode, string> = {visual: t.viewVisual, preview: t.viewPreview, source: t.viewSource};
  return (
    <span className="mode-toggle" role="group" aria-label={t.viewLabel}>
      {modesOf(path).map((each) => (
        <button key={each} type="button" className={each === mode ? "btn btn-ink" : "btn"} aria-pressed={each === mode} onClick={() => onChange(each)}>
          {labels[each]}
        </button>
      ))}
    </span>
  );
};
