import type {EditorView} from "@milkdown/kit/prose/view";

/**
 * The keyboard in what floats over the visual editor: Alt+F10 goes to the toolbar of the selected text,
 * the arrows move in it, and Esc goes back to where it was opened from instead of closing the dialog
 * around the editor. Esc also closes the language list of a code block first, and so does the focus leaving it.
 */

type Key = Pick<KeyboardEvent, "key" | "altKey">;

const MOVES: Partial<Record<string, number>> = {ArrowRight: 1, ArrowLeft: -1};

const LANGUAGE_PARTS = ".language-button, .language-picker";

const openLanguageButton = (root: Element): HTMLElement | null =>
  root.querySelector<HTMLElement>(".language-button[data-expanded=true]");

const toolbarKey = (key: string, buttons: HTMLElement[], target: Element, view: EditorView): boolean => {
  const move = MOVES[key];
  if (key === "Escape") {
    view.focus();
  } else if (move !== undefined) {
    buttons.at((buttons.findIndex((button) => button === target) + move) % buttons.length)?.focus();
  }
  return key === "Escape" || move !== undefined;
};

/** True when the key was handled here, so that the caller stops it. */
export const handleFloatingKey = ({key, altKey}: Key, target: Element, host: Element, view: EditorView): boolean => {
  const buttons = [...host.querySelectorAll<HTMLElement>(".milkdown-toolbar[data-show=true] .toolbar-item")];
  if (key === "F10" && altKey) {
    buttons[0]?.focus();
    return buttons.length > 0;
  }
  if (target.closest(".milkdown-toolbar") !== null) {
    return toolbarKey(key, buttons, target, view);
  }
  const picker = openLanguageButton(target.closest(LANGUAGE_PARTS)?.parentElement ?? host);
  // Crepe takes the language on Enter, but leaves its list open.
  if (picker && (key === "Escape" || (key === "Enter" && target.matches(".language-list-item")))) {
    picker.click();
    picker.focus();
    return true;
  }
  return false;
};

/** A press in the language list, outside its search box, must not take the focus: nothing would close the list then. */
export const keepsListFocus = (target: Element): boolean =>
  target.closest(".language-picker") !== null && target.closest("input") === null;

/** Closes the language list that the focus leaves; Crepe closes it only on a click outside. */
export const closeLeftLanguageList = (from: Element, to: Element | null): void => {
  const tools = from.closest(LANGUAGE_PARTS)?.parentElement;
  // No `to`: the window lost the focus, or a press on nothing focusable, which is Crepe's to handle.
  if (!tools || to === null || to.closest(LANGUAGE_PARTS)?.parentElement === tools) {
    return;
  }
  // In Safari a press on the button also moves the focus away.
  if (tools.querySelector(":is(.language-button, .language-picker):active") === null) {
    openLanguageButton(tools)?.click();
  }
};
