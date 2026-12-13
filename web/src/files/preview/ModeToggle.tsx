import {useI18n} from "../../i18n/context";

/** Source or rendered view of a markdown file; markdown opens rendered. */

export const isMarkdown = (path: string): boolean => /\.(md|markdown)$/i.test(path);

type Props = {preview: boolean; onChange: (preview: boolean) => void};

export const ModeToggle = ({preview, onChange}: Props) => {
  const {t} = useI18n();
  return (
    <span className="mode-toggle" role="group" aria-label={t.viewLabel}>
      <button type="button" className={preview ? "btn" : "btn btn-ink"} aria-pressed={!preview} onClick={() => onChange(false)}>{t.viewSource}</button>
      <button type="button" className={preview ? "btn btn-ink" : "btn"} aria-pressed={preview} onClick={() => onChange(true)}>{t.viewPreview}</button>
    </span>
  );
};
