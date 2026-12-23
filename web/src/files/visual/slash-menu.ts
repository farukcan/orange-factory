import type {BlockEditFeatureConfig, SlashMenuRenderContext, SlashMenuRenderer, SlashMenuState} from "@milkdown/crepe/feature/block-edit";
import {editorViewCtx} from "@milkdown/kit/core";

/**
 * The "/" menu as a listbox: the focus stays in the text, which points at the option the arrows are on
 * (`aria-activedescendant`). Crepe decides when it opens, where, and what is in it. Over 100 lines: the
 * parts share the open menu's state.
 */

const KEYS = ["ArrowDown", "ArrowUp", "Enter", "Escape"];

/** `label` is asked for on every draw: the language can change. */
export const slashMenu = (id: string, label: () => string): BlockEditFeatureConfig => {
  let caretTop = 0; // where the caret was when Crepe last placed the menu

  const renderMenu = ({ctx, container, run, hide}: SlashMenuRenderContext): SlashMenuRenderer => {
    let state: SlashMenuState | null = null; // null while closed
    let active = 0;
    let whileOpen = new AbortController();
    container.id = id;
    container.setAttribute("role", "listbox");
    container.tabIndex = -1; // it scrolls, so Tab would stop on it, close it, and lose the focus
    // A press on the menu leaves the focus in the text.
    container.addEventListener("pointerdown", (event) => event.preventDefault());

    const activate = (index: number): void => {
      active = index;
      container.querySelectorAll("[role=option]").forEach((option, at) => {
        option.setAttribute("aria-selected", String(at === index));
        option.classList.toggle("hover", at === index);
      });
      ctx.get(editorViewCtx).dom.setAttribute("aria-activedescendant", `${id}-${index}`);
    };

    const optionOf = (item: SlashMenuState["groups"][number]["items"][number]): HTMLElement => {
      const option = document.createElement("li");
      option.id = `${id}-${item.index}`;
      option.setAttribute("role", "option");
      option.innerHTML = item.icon; // Crepe's own SVG
      option.append(item.label);
      option.addEventListener("pointermove", () => activate(item.index));
      option.addEventListener("click", () => run(item));
      return option;
    };

    const groupOf = ({label: name, items}: SlashMenuState["groups"][number]): HTMLElement => {
      const group = document.createElement("ul");
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", name);
      const title = document.createElement("li");
      title.className = "menu-title";
      title.setAttribute("aria-hidden", "true"); // it is the group's name already
      title.textContent = name;
      group.append(title, ...items.map(optionOf));
      return group;
    };

    const onKey = (event: KeyboardEvent): void => {
      const {key, isComposing, altKey, ctrlKey, metaKey, shiftKey} = event;
      if (state === null || isComposing || altKey || ctrlKey || metaKey || shiftKey || !KEYS.includes(key)) {
        return;
      }
      event.preventDefault(); // Esc would close the dialog around the editor
      event.stopPropagation();
      if (key === "Escape") {
        hide();
      } else if (key === "Enter") {
        run(state.groups.flatMap(({items}) => items)[active]);
      } else {
        activate((active + (key === "ArrowDown" ? 1 : -1) + state.size) % state.size);
        container.querySelector("[aria-selected=true]")?.scrollIntoView({block: "nearest"});
      }
    };

    // Crepe places the menu once, on the screen: it follows the text when that scrolls,
    // and closes once the caret is out of sight.
    const onScroll = ({target}: Event): void => {
      const view = ctx.get(editorViewCtx);
      if (target instanceof Node && target.contains(view.dom)) {
        const {top, bottom} = view.coordsAtPos(view.state.selection.head);
        const box = view.dom.closest(".visual-editor")?.getBoundingClientRect();
        if (box !== undefined && (bottom < box.top || top > box.bottom)) {
          hide();
          return;
        }
        container.style.top = `${parseFloat(container.style.top) + top - caretTop}px`;
        caretTop = top;
      }
    };

    const open = (): void => {
      const {dom} = ctx.get(editorViewCtx);
      whileOpen = new AbortController();
      const {signal} = whileOpen;
      window.addEventListener("keydown", onKey, {capture: true, signal});
      window.addEventListener("scroll", onScroll, {capture: true, signal});
      dom.addEventListener("blur", hide, {signal});
      dom.setAttribute("aria-controls", id);
    };

    const close = (): void => {
      whileOpen.abort();
      const {dom} = ctx.get(editorViewCtx);
      dom.removeAttribute("aria-controls");
      dom.removeAttribute("aria-activedescendant");
    };

    return {
      update: (next) => {
        const before = state;
        state = next.show ? next : null;
        if (state === null) {
          if (before !== null) {
            close();
          }
          return;
        }
        if (before === null) {
          open();
        }
        container.setAttribute("aria-label", label());
        container.replaceChildren(...state.groups.map(groupOf));
        activate(before?.filter === state.filter ? active : 0);
      },
      destroy: () => whileOpen.abort(),
    };
  };

  return {
    renderMenu,
    slashMenu: {
      // Fixed (also in the styles): a small dialog around the editor would cut it off.
      floatingUIOptions: {strategy: "fixed"},
      middleware: [{name: "caret", fn: ({rects}) => {
        caretTop = rects.reference.y;
        return {};
      }}],
    },
  };
};
