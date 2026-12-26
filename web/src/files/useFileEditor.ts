import {useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction} from "react";
import type {FileView, SaveConflict, SaveFileResult} from "../../../shared/files";
import {ApiError, getJson, messageOf, postJson, putJson} from "../api";
import {useI18n} from "../i18n/context";
import {useHeldEdits, type HeldEdits} from "./useHeldEdits";

/**
 * One open file: its content, the edit buffer, and saves or restores that go through the server's
 * guards. A 409 comes back as `conflict` for the page to explain. Mount it under a `key` of the
 * path: a new file, new state. Past 100 lines on purpose: load, save/restore and conflict all share
 * the one edit buffer.
 */

export type FileAction = {kind: "save"} | {kind: "restore"; backupId: string};

export type FileEditor = HeldEdits & {
  view: FileView | null;
  loadError: string | null;
  text: string; // without the edits the visual editor still holds
  // Bumps whenever the buffer is replaced from outside (load, revert): remount the editor with it.
  docKey: number;
  dirty: boolean;
  busy: boolean; // a save or restore is in flight: a second one would race it on the same base version
  conflict: SaveConflict | null;
  actionError: string | null;
  notice: string | null;
  historyKey: number;
  setText: Dispatch<SetStateAction<string>>; // an updater edits the latest buffer (form fields and body in turn)
  setTyping: (typing: boolean) => void; // a field box holds text not in `text` yet; every way to save leaves the box first
  revert: () => void;
  reload: () => void;
  refresh: () => void; // takes a newer version from the disk, once no edits are pending here
  run: (action: FileAction) => Promise<void>;
  dismissConflict: () => void;
};

/** The buffer after a save of `sent` wrote `written`: the server's text, unless it was edited during the save. */
export const textAfterSave = (current: string, sent: string, written: string): string => (current === sent ? written : current);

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
  const [checks, setChecks] = useState(0);
  const [conflict, setConflict] = useState<SaveConflict | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [historyKey, setHistoryKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const {holding, hold, settle} = useHeldEdits(text, setText);
  const [typing, setTyping] = useState(false);
  const dirty = holding || typing || text !== saved;
  const shown = useRef(view);
  useEffect(() => {
    shown.current = view;
  });
  const show = useCallback((loaded: FileView): void => {
    setView(loaded);
    setText(loaded.text ?? "");
    setSaved(loaded.text ?? "");
    hold(null);
    setDocKey((value) => value + 1);
    setLoadError(null);
    setActionError(null);
    setConflict(null); // the loaded version is the new base: an older refusal no longer applies
  }, [hold]);
  const reload = useCallback(() => setLoads((value) => value + 1), []);
  useEffect(() => {
    let cancelled = false;
    getJson<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`).then((loaded) => {
      if (!cancelled) {
        show(loaded);
      }
    }, (failure: unknown) => {
      if (!cancelled) {
        setLoadError(messageOf(failure));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [path, loads, show]);
  const refresh = useCallback(() => setChecks((value) => value + 1), []);
  useEffect(() => {
    // Asked while edits are pending or a save runs: this runs again once they are gone. Typing meanwhile cancels it.
    if (checks === 0 || dirty || busy) {
      return undefined;
    }
    let cancelled = false;
    getJson<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`).then((loaded) => {
      const base = shown.current;
      if (cancelled || base === null) {
        return; // the first load is still on its way
      }
      if (loaded.version !== base.version) {
        show(loaded);
      } else if (loaded.modifiedAt !== base.modifiedAt) {
        setView({...base, modifiedAt: loaded.modifiedAt}); // written again with the same content: the editor stays
      }
    }, (failure: unknown) => {
      if (!cancelled) {
        setActionError(messageOf(failure));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [path, checks, loads, dirty, busy, show]);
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
        const full = settle();
        if (full === saved) {
          return; // the visual editor's edits came to nothing (an empty paragraph)
        }
        const result = await putJson<SaveFileResult>("/api/files/file", {path, text: full, baseVersion: view.version});
        // The server's text: it wrote base64 images as files. The visual editor is left as it is (cursor, undo).
        setView({...view, version: result.version, modifiedAt: result.modifiedAt, text: result.text});
        setSaved(result.text);
        setText((current) => textAfterSave(current, full, result.text));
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
    hold(null);
    setDocKey((value) => value + 1);
  };
  return {view, loadError, text, docKey, dirty, busy, conflict, actionError, notice, historyKey,
    setText, setTyping, hold, settle, revert, reload, refresh, run, dismissConflict: () => setConflict(null)};
};
