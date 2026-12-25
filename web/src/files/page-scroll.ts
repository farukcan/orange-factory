import {monaco} from "./monaco-setup";
import {visibleArea} from "./visual/visible-area";

/** Scrolls what is around a code editor (the new card form, else the page), which Monaco itself never does. */

type Code = monaco.editor.IStandaloneCodeEditor;
type Span = {top: number; bottom: number};

/** How far a line is out of the area it should show in: negative above it, 0 when it shows. */
export const outBy = (line: Span, area: Span): number =>
  line.top < area.top ? line.top - area.top : Math.max(0, line.bottom - area.bottom);

const lineSpan = (editor: Code, host: Element, at: monaco.IPosition): Span => {
  const top = host.getBoundingClientRect().top + editor.getTopForPosition(at.lineNumber, at.column) - editor.getScrollTop();
  return {top, bottom: top + editor.getOption(monaco.editor.EditorOption.lineHeight)};
};

export const scrollerOf = (host: Element): Element => host.closest(".new-card") ?? document.documentElement;

/** As little as brings the line into view, so typing never makes the page jump. */
export const followLine = (editor: Code, host: Element, at: monaco.IPosition): void => {
  const by = outBy(lineSpan(editor, host, at), visibleArea(host));
  if (by !== 0) {
    scrollerOf(host).scrollBy(0, by);
  }
};

/** A line out of view goes to the middle of the screen; one in view stays where it is. */
export const centreLine = (editor: Code, host: Element, at: monaco.IPosition): void => {
  const line = lineSpan(editor, host, at);
  const area = visibleArea(host);
  if (outBy(line, area) !== 0) {
    scrollerOf(host).scrollBy(0, (line.top + line.bottom - area.top - area.bottom) / 2);
  }
};
