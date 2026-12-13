import {useCallback, useEffect, useState, type Dispatch, type SetStateAction} from "react";
import type {FileView, SaveConflict, SaveFileResult} from "../../../shared/files";
import {ApiError, getJson, messageOf, postJson, putJson} from "../api";
import {useI18n} from "../i18n/context";

/**
 * One open file: its content, the edit buffer, and saves or restores that go through the server's
 * guards. A 409 comes back as `conflict` for the page to explain. Mount it under a `key` of the
 * path: a new file, new state. Past 100 lines on purpose: load, save/restore and conflict all share
 * the one edit buffer.
 */

export type FileAction = {kind: "save"} | {kind: "restore"; backupId: string};

export type FileEditor = {
  view: FileView | null;
  loadError: string | null;
  text: string;
  // Bumps whenever the buffer is replaced from outside (load, revert): remount the editor with it.
  docKey: number;
  dirty: boolean;
  busy: boolean; // a save or restore is in flight: a second one would race it on the same base version
  conflict: SaveConflict | null;
  actionError: string | null;
  notice: string | null;
  historyKey: number;
  setText: Dispatch<SetStateAction<string>>; // an updater edits the latest buffer (form fields and body in turn)
  revert: () => void;
  reload: () => void;
  run: (action: FileAction) => Promise<void>;
  dismissConflict: () => void;
};

const isConflict = (failure: unknown): failure is ApiError =>
  failure instanceof ApiError && failure.status === 409 && typeof failure.body === "object" && failure.body !== null && "reason" in failure.body;

export const useFileEditor = (path: string): FileEditor => {
  const {t} = useI18n();
  const [view, setView] = useState<FileView | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState("");
  const [docKey, setDocKey] = useState(0);
  const [loads, setLoads] = useState(0);
  const [conflict, setConflict] = useState<SaveConflict | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [historyKey, setHistoryKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(() => setLoads((value) => value + 1), []);
  useEffect(() => {
    let cancelled = false;
    getJson<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`).then((loaded) => {
      if (!cancelled) {
        setView(loaded);
        setText(loaded.text ?? "");
        setSaved(loaded.text ?? "");
        setDocKey((value) => value + 1);
        setLoadError(null);
        setConflict(null); // the loaded version is the new base: an older refusal no longer applies
      }
    }, (failure: unknown) => {
      if (!cancelled) {
        setLoadError(messageOf(failure));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [path, loads]);
  const run = async (action: FileAction): Promise<void> => {
    if (view === null || view.version === null) {
      throw new Error(`${path} is not an editable text file`);
    }
    setBusy(true);
    setConflict(null);
    setNotice(null); // a stale "saved" must not sit beside a new refusal
    setActionError(null);
    try {
      if (action.kind === "save") {
        const result = await putJson<SaveFileResult>("/api/files/file", {path, text, baseVersion: view.version});
        setView({...view, version: result.version, modifiedAt: result.modifiedAt, text});
        setSaved(text);
        setNotice(t.saved(result.backupId));
      } else {
        const result = await postJson<SaveFileResult>("/api/files/restore", {path, backupId: action.backupId, baseVersion: view.version});
        setNotice(t.restored(action.backupId, result.backupId));
        reload();
      }
      setHistoryKey((value) => value + 1);
    } catch (failure) {
      if (isConflict(failure)) {
        setConflict(failure.body as SaveConflict);
      } else {
        setActionError(messageOf(failure));
      }
    } finally {
      setBusy(false);
    }
  };
  const revert = (): void => {
    setText(saved);
    setDocKey((value) => value + 1);
  };
  return {view, loadError, text, docKey, dirty: text !== saved, busy, conflict, actionError, notice, historyKey,
    setText, revert, reload, run, dismissConflict: () => setConflict(null)};
};
