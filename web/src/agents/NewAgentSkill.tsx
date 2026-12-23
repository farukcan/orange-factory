import {useState} from "react";
import type {AgentSkill} from "../../../shared/agent-skills";
import type {InitOptions, InstallReport} from "../../../shared/catalog";
import {postJson, usePolled} from "../api";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import {agentSkillHref, navigate, sessionHref, useCreateDialog} from "../router";
import {useSessionFields} from "../session/SessionFields";
import {newFilePath, writePrompt} from "./writePrompt";

/**
 * A new agent or skill (docs/spec.md §6): a blank one with name and description, a catalog copy into the
 * project (tracked for updates), or a panel session that writes it from a short recipe.
 */

type Mode = "blank" | "catalog" | "claude";
const MODES: Mode[] = ["blank", "catalog", "claude"];
const KINDS: AgentSkill["kind"][] = ["agent", "skill"];

const NewDialog = ({onClose}: {onClose: () => void}) => {
  const {t} = useI18n();
  const [mode, setMode] = useState<Mode>("blank");
  const [kind, setKind] = useState<AgentSkill["kind"]>("agent");
  const [place, setPlace] = useState(".claude");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [picked, setPicked] = useState("");
  const accounts = usePolled<string[]>("/api/claude-configs", 0);
  const catalog = usePolled<InitOptions>("/api/init", 0);
  const fields = useSessionFields({kind: "pick", exclude: null}, null);
  const catalogNames = (kind === "agent" ? catalog.data?.agents : catalog.data?.skills) ?? [];
  const confirm = async (): Promise<void> => {
    if (mode === "blank") {
      navigate(agentSkillHref((await postJson<{path: string}>("/api/agent-skills", {kind, place, name: name.trim(), description: text.trim()})).path));
    } else if (mode === "catalog") {
      const report = await postJson<InstallReport>("/api/agent-skills/catalog", {kind, name: picked});
      if (report.local.length > 0) {
        throw new Error(t.catalogLocalExists(report.local[0]));
      }
      navigate(agentSkillHref(newFilePath(kind, ".claude", picked)));
    } else {
      const body = {...fields.settings(), prompt: writePrompt(kind, place, name.trim(), text.trim()), resumeId: null};
      navigate(sessionHref((await postJson<{sessionId: string}>("/api/sessions", body)).sessionId));
    }
  };
  return (
    <Dialog title={t.newAgentSkill} confirmLabel={mode === "claude" ? t.start : t.create} destructive={false} onConfirm={confirm} onClose={onClose}>
      <span className="mode-toggle" role="group" aria-label={t.newAgentSkill}>
        {MODES.map((value) => (
          <button key={value} type="button" className={mode === value ? "btn btn-ink" : "btn"} aria-pressed={mode === value}
            onClick={() => setMode(value)}>{t.newMode[value]}</button>
        ))}
      </span>
      <label className="label">{t.newKind}
        <select value={kind} onChange={(event) => setKind(KINDS.find((value) => value === event.target.value) ?? kind)}>
          {KINDS.map((value) => <option key={value} value={value} lang="en">{value}</option>)}
        </select>
      </label>
      {mode === "catalog" ? (
        <label className="label">{t.catalogPick}
          <select value={picked} onChange={(event) => setPicked(event.target.value)}>
            <option value="" disabled>—</option>
            {catalogNames.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      ) : (
        <>
          <label className="label">{t.newPlace}
            <select value={place} onChange={(event) => setPlace(event.target.value)}>
              <option value=".claude">{t.scopeProject} (.claude)</option>
              {(accounts.data ?? []).map((dir) => <option key={dir} value={dir}>{t.scopeUser} ({dir})</option>)}
            </select>
          </label>
          <label className="label">{t.newName}<input type="text" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="label">{mode === "blank" ? t.newDescription : t.newRecipe}
            <textarea rows={mode === "blank" ? 2 : 4} value={text} onChange={(event) => setText(event.target.value)} />
          </label>
        </>
      )}
      {mode === "catalog" && <p className="muted">{t.catalogHint}</p>}
      {mode === "claude" && fields.view}
    </Dialog>
  );
};

export const NewAgentSkillButton = ({creating}: {creating: boolean}) => {
  const {t} = useI18n();
  const dialog = useCreateDialog(creating);
  return (
    <>
      <button type="button" className="btn btn-primary" onClick={dialog.show}>{t.newShort}</button>
      {dialog.open && <NewDialog onClose={dialog.close} />}
    </>
  );
};
