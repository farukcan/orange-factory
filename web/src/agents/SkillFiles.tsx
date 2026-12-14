import {useState} from "react";
import {messageOf, postJson, usePolled} from "../api";
import {ErrorLine} from "../components/ui";
import type {GuardedOpen} from "../files/useGuardedOpen";
import {useI18n} from "../i18n/context";

/** A skill folder's files (SKILL.md first) and a new file in it; opening goes through the owner's guard. */
export const SkillFiles = ({folder, shown, files}: {folder: string; shown: string; files: GuardedOpen}) => {
  const {t} = useI18n();
  const list = usePolled<string[]>(`/api/agent-skills/files?folder=${encodeURIComponent(folder)}`, 0);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const skillFile = `${folder}/SKILL.md`;
  const sorted = [...list.data ?? []].sort((a, b) => Number(b === skillFile) - Number(a === skillFile) || a.localeCompare(b));
  const create = (): void => {
    setError(null);
    postJson<{path: string}>("/api/files/new", {path: `${folder}/${name.trim()}`, text: ""})
      .then((created) => { setName(""); list.reload(); files.open(created.path); }, (failure: unknown) => setError(messageOf(failure)));
  };
  return (
    <aside className="skill-files">
      <ErrorLine error={list.error} />
      {sorted.map((file) => (
        <button key={file} type="button" className={file === shown ? "tree-row active" : "tree-row"} onClick={() => files.open(file)}>
          {file.slice(folder.length + 1)}
        </button>
      ))}
      <div className="row">
        <input type="text" aria-label={t.newFileName} placeholder="reference.md" value={name} onChange={(event) => setName(event.target.value)} />
        <button type="button" className="btn" disabled={name.trim() === ""} onClick={create}>{t.addFile}</button>
      </div>
      <ErrorLine error={error} />
    </aside>
  );
};
