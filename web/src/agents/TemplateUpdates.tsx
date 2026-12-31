import {useState} from "react";
import type {TemplateUpdate} from "../../../shared/catalog";
import {messageOf, postJson, usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {Chip, ErrorLine} from "../components/ui";
import {LazyDiffEditor} from "../files/LazyEditor";
import {useI18n} from "../i18n/context";

/**
 * Template updates (docs/spec.md §6): tracked class templates, agents and skills whose catalog version
 * changed. Each shows local ↔ new; apply backs up and overwrites, skip keeps the local file. A new schema
 * can make cards invalid: the count shows after applying. Apply all takes every update not changed locally; the
 * CLI script, the CLAUDE.md block and the allow rule (managed) are never skipped. Nothing is shown while there is no update.
 * The list starts closed, so it does not push the agents and skills off the screen.
 */

// `locked`: Apply all is running; a row's own apply would race it on config.yaml.
const UpdateRow = ({update, locked, onDone}: {update: TemplateUpdate; locked: boolean; onDone: () => void}) => {
  const {t} = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const act = (action: "apply" | "skip"): void => {
    setBusy(true);
    setError(null);
    postJson(`/api/catalog/updates/${action}`, {path: update.path, localSha256: update.localSha256})
      .then(onDone, (failure: unknown) => setError(messageOf(failure)))
      .finally(() => setBusy(false));
  };
  return (
    <div className="update-row">
      <div className="spread">
        <span className="mono-id">{update.path} {update.changedLocally && <Chip tone="waiting">{t.changedLocally}</Chip>}</span>
        <span className="row">
          <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{t.showDiff}</button>
          {!update.managed && <button type="button" className="btn" disabled={busy || locked} onClick={() => act("skip")}>{t.skipUpdate}</button>}
          <button type="button" className="btn" disabled={busy || locked} onClick={() => act("apply")}>{t.applyUpdate}</button>
        </span>
      </div>
      <ErrorLine error={error} />
      {open && <div className="editor-box"><LazyDiffEditor path={update.path} original={update.local ?? ""} modified={update.next} /></div>}
    </div>
  );
};

export const TemplateUpdates = () => {
  const {t} = useI18n();
  const {index} = useCards();
  const updates = usePolled<TemplateUpdate[]>("/api/catalog/updates", 0);
  const [applied, setApplied] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const invalid = index?.cards.filter((card) => card.errors.length > 0).length ?? 0;
  const unchanged = (updates.data ?? []).filter((update) => !update.changedLocally).length;
  const changed = (updates.data?.length ?? 0) - unchanged;
  if ((updates.data?.length ?? 0) === 0 && !applied && updates.error === null) {
    return null;
  }
  const applyAll = (): void => {
    setBusy(true);
    setError(null);
    postJson("/api/catalog/updates/apply-all", {})
      .then(() => setApplied(true), (failure: unknown) => setError(messageOf(failure)))
      .finally(() => { setBusy(false); updates.reload(); });
  };
  return (
    <section className="panel-section">
      <div className="spread update-head">
        <span className="row">
          <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{t.templateUpdates(updates.data?.length ?? 0)}</button>
          {changed > 0 && <Chip tone="waiting">{t.changedLocally} · {changed}</Chip>}
        </span>
        {unchanged > 0 && (
          <button type="button" className="btn" disabled={busy} title={t.applyAllHint} onClick={applyAll}>{t.applyAll(unchanged)}</button>
        )}
      </div>
      <ErrorLine error={updates.error ?? error} />
      {/* Hidden, not unmounted: a row keeps its open diff and its error. */}
      <div hidden={!open}>
        <p className="muted">{t.templateUpdatesBody}</p>
        {(updates.data ?? []).map((update) => (
          <UpdateRow key={update.path} update={update} locked={busy} onDone={() => { setApplied(true); updates.reload(); }} />
        ))}
      </div>
      {applied && <p className={invalid > 0 ? "error-line" : "muted"}>{t.afterUpdate(invalid)}</p>}
    </section>
  );
};
