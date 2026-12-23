import type {EditorView} from "@milkdown/kit/prose/view";

/**
 * The keyboard in what floats over the visual editor: Alt+F10 goes to the toolbar of the selected text,
 * the arrows move in it, and Esc goes back to where it was opened from instead of closing the dialog
 * around the editor. True when the key was one of these.
 */

type Key = Pick<KeyboardEvent, "key" | "altKey">;

const MOVES: Partial<Record<string, number>> = {ArrowRight: 1, ArrowLeft: -1};

const toolbarKey = (key: string, buttons: HTMLElement[], target: Element, view: EditorView): boolean => {
  const move = MOVES[key];
  if (key === "Escape") {
    view.focus();
  } else if (move !== undefined) {
    buttons.at((buttons.findIndex((button) => button === target) + move) % buttons.length)?.focus();
  }
  return key === "Escape" || move !== undefined;
};

export const handleFloatingKey = ({key, altKey}: Key, target: Element, host: Element, view: EditorView): boolean => {
  const buttons = [...host.querySelectorAll<HTMLElement>(".milkdown-toolbar[data-show=true] .toolbar-item")];
  if (key === "F10" && altKey) {
    buttons[0]?.focus();
    return buttons.length > 0;
  }
  if (target.closest(".milkdown-toolbar") !== null) {
    return toolbarKey(key, buttons, target, view);
  }
  const picker = target.closest(".language-picker")?.parentElement?.querySelector<HTMLElement>(".language-button");
  // Crepe takes the language on Enter, but leaves its list open.
  if (picker && (key === "Escape" || (key === "Enter" && target.matches(".language-list-item")))) {
    picker.click();
    picker.focus();
    return true;
  }
  return false;
};
