import {monaco} from "./monaco-setup";
import {followLine, scrollerOf} from "./page-scroll";
import {lowestBar} from "./visual/visible-area";

/**
 * A code editor in a box as long as its text, so that the page (or the new card form) scrolls it (MD-034).
 * Monaco draws every line it is tall enough for, and is slow at 300 (measured in JOB-115): so it is only as tall
 * as the screen, sticks there (styles/files.css), and shows the part of the text the page is scrolled to.
 */

const MIN_ROOM = 60; // px: three lines, however little the bars leave

export const growWithText = (editor: monaco.editor.IStandaloneCodeEditor, host: HTMLElement, box: HTMLElement): (() => void) => {
  const scroller = scrollerOf(host);
  const bar = lowestBar(host);
  // Where the editor sticks, as `top` in CSS: under the lowest bar, once that sticks itself.
  const stickyTop = (): number => (bar === null ? 0 : parseFloat(getComputedStyle(bar).top) + bar.offsetHeight);
  const padding = (): number => parseFloat(getComputedStyle(scroller).paddingTop);

  const fit = (): void => {
    if (box.clientWidth === 0) {
      return; // hidden under the preview: without a width every letter would wrap
    }
    box.style.height = `${editor.getContentHeight()}px`;
    const top = stickyTop();
    const height = Math.min(box.clientHeight, Math.max(MIN_ROOM, scroller.clientHeight - padding() - top));
    host.style.top = `${top}px`;
    if (host.style.height !== `${height}px`) {
      host.style.height = `${height}px`;
      editor.layout();
    }
  };
  const showScrolledPart = (): void => {
    if (box.clientWidth > 0) {
      editor.setScrollTop(host.getBoundingClientRect().top - box.getBoundingClientRect().top);
    }
  };
  // Monaco scrolled by itself (the caret, a match, the page keys, a drag past the edge): the page goes there instead.
  const scrollPageAlong = (scrollTop: number): void => {
    const boxTop = box.getBoundingClientRect().top;
    if (box.clientWidth === 0 || Math.abs(scrollTop - (host.getBoundingClientRect().top - boxTop)) < 1) {
      return;
    }
    fit(); // the text may just have become longer
    const scrollerTop = scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top;
    scroller.scrollBy(0, scrollTop - (scrollerTop + padding() + stickyTop() - boxTop));
    showScrolledPart();
  };
  const refit = (): void => {
    fit();
    showScrolledPart();
  };

  editor.updateOptions({scrollbar: {vertical: "hidden", handleMouseWheel: false}});
  // These end with the editor.
  editor.onDidContentSizeChange(refit);
  editor.onDidLayoutChange(refit); // shown again, or another width
  editor.onDidScrollChange((event) => event.scrollTopChanged && scrollPageAlong(event.scrollTop));
  editor.onDidChangeCursorPosition(({position}) => {
    // Select all moves the caret to the end, but nobody asked to go there.
    const all = editor.getModel()?.getFullModelRange() ?? null;
    if (box.clientWidth > 0 && !monaco.Range.equalsRange(editor.getSelection(), all)) {
      fit(); // the line may be new: the page has to be long enough to scroll to it
      followLine(editor, host, position); // the editor may be partly below the screen
    }
  });
  refit();
  const bars = new ResizeObserver(refit); // a refused save makes the file's bar taller, and a body's sticks under it
  [bar, host.closest(".file-viewer")?.querySelector(".file-head") ?? null, scroller].forEach((element) => element !== null && bars.observe(element));
  window.addEventListener("resize", refit);
  window.addEventListener("scroll", showScrolledPart, {capture: true, passive: true}); // capture: the form's scroll does not bubble
  return () => {
    bars.disconnect();
    window.removeEventListener("resize", refit);
    window.removeEventListener("scroll", showScrolledPart, {capture: true});
  };
};
