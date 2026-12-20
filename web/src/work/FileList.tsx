import {useI18n} from "../i18n/context";

/** A titled list of files in a dialog; nothing when there are none. */

const SHOWN = 200;

export const FileList = ({title, files, warning}: {title: string; files: string[]; warning: boolean}) => {
  const {t} = useI18n();
  return files.length === 0 ? null : (
    <div className={warning ? "conflict" : "work-details"}>
      <p>{title}</p>
      <ul className="review-cards">
        {files.slice(0, SHOWN).map((file) => <li key={file}><code>{file}</code></li>)}
        {files.length > SHOWN && <li>{t.closeMore(files.length - SHOWN)}</li>}
      </ul>
    </div>
  );
};
