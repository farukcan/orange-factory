import {useCallback, useState, type ReactNode} from "react";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";

/**
 * Which file a browser shows, and the one way to change it. Every open (a tree row, a markdown
 * link) goes through `open`, so unsaved edits are never dropped silently: with edits pending it
 * asks first. The owner renders `dialog`.
 */

export type GuardedOpen = {
  selected: string | null;
  open: (path: string) => void;
  onDirtyChange: (dirty: boolean) => void;
  dialog: ReactNode;
};

export const useGuardedOpen = (): GuardedOpen => {
  const {t} = useI18n();
  const [selected, setSelected] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);
  const open = (path: string): void => {
    if (path === selected) {
      return;
    }
    if (dirty) {
      setPending(path);
    } else {
      setSelected(path);
    }
  };
  const dialog = pending === null ? null : (
    <Dialog title={t.unsavedTitle} confirmLabel={t.unsavedConfirm} destructive onConfirm={async () => {
      setDirty(false);
      setSelected(pending);
    }} onClose={() => setPending(null)}>
      <p>{t.unsavedBody(selected ?? "")}</p>
    </Dialog>
  );
  return {selected, open, onDirtyChange, dialog};
};
