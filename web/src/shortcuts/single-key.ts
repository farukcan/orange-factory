/** When a single-key shortcut applies (MD-037). Shift stays allowed: `/` is Shift+7 on a Turkish Q keyboard. */

export type Shortcut = "search" | "list";

// `.monaco-editor` covers what of Monaco is no text box: the focused line numbers, its widgets.
const TYPING = "input, textarea, select, [contenteditable], .monaco-editor";

type Press = Pick<KeyboardEvent, "key" | "defaultPrevented" | "isComposing" | "repeat" | "metaKey" | "ctrlKey" | "altKey" | "target">;

export const shortcutFor = (event: Press, dialogOpen: boolean): Shortcut | null => {
  if (dialogOpen || event.defaultPrevented || event.isComposing || event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
    return null;
  }
  if ((event.target as Element | null)?.closest?.(TYPING)) {
    return null;
  }
  return event.key === "/" ? "search" : event.key === "?" ? "list" : null;
};
