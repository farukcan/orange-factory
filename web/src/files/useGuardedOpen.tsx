import {useCallback, useState, type ReactNode} from "react";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import type {EditorReveal} from "./CodeEditor";

/**
 * Which file a browser shows, and the one way to change it. Every open (a tree row, a markdown
 * link, a content search hit) goes through `open` or `openAt`, so unsaved edits are never dropped
 * silently: with edits pending it asks first. `openAt` also selects a place in the file; in the file
 * already shown it only moves there. The owner renders `dialog`.
 */

export type GuardedOpen = {
  selected: string | null;
  reveal: EditorReveal | null;
  open: (path: string) => void;
  openAt: (path: string, reveal: EditorReveal) => void;
  onDirtyChange: (dirty: boolean) => void;
  dialog: ReactNode;
};

type Target = {path: string; reveal: EditorReveal | null};

export const useGuardedOpen = (): GuardedOpen => {
  const {t} = useI18n();
  const [shown, setShown] = useState<Target | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState<Target | null>(null);
  const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);
  // shortcut: a hit in the open file with unsaved edits uses the saved file's line and column, so edits above it
  // shift the selection; search again after saving if that matters.
  const go = (target: Target): void => {
    const same = target.path === shown?.path;
    if (same && target.reveal === null) {
      return;
    }
    if (dirty && !same) {
      setPending(target);
    } else {
      setShown(target);
    }
  };
  const dialog = pending === null ? null : (
    <Dialog title={t.unsavedTitle} confirmLabel={t.unsavedConfirm} destructive onConfirm={async () => {
      setDirty(false);
      setShown(pending);
    }} onClose={() => setPending(null)}>
      <p>{t.unsavedBody(shown?.path ?? "")}</p>
    </Dialog>
  );
  return {selected: shown?.path ?? null, reveal: shown?.reveal ?? null, open: (path) => go({path, reveal: null}),
    openAt: (path, reveal) => go({path, reveal}), onDirtyChange, dialog};
};
