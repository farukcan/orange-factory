/** When a single-key shortcut applies (MD-037). Shift stays allowed: `/` is Shift+7 on a Turkish Q keyboard. */

export type Shortcut = "search" | "list";

// `.monaco-editor` and `.visual-editor` cover what of them is no text box: line numbers, widgets, the toolbar.
const TYPING = "input, textarea, select, [contenteditable], .monaco-editor, .visual-editor";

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

/** The first search box on show: a page may keep a hidden one mounted (the Files page's two searches). */
export const searchBox = (root: ParentNode): HTMLInputElement | null =>
  [...root.querySelectorAll<HTMLInputElement>('main input[type="search"]')].find((box) => box.checkVisibility()) ?? null;
