import type {ReactNode} from "react";
import {ErrorLine} from "../components/ui";
import {ConflictNotice} from "./ConflictNotice";
import type {FileEditor} from "./useFileEditor";

/**
 * The bar of an open file (its name, then its buttons) and why the last save was refused. Over the visual
 * editor and a markdown source it stays at the top of the screen (styles/files.css), so a refusal shows wherever Save was pressed.
 */

/** Tells the styles how much of the screen it covers. On a narrow screen the name above the buttons scrolls away. */
const measureHead = (head: HTMLDivElement): (() => void) => {
  const {style} = document.documentElement;
  const observer = new ResizeObserver(() => {
    const [name, buttons] = head.querySelectorAll<HTMLElement>(":scope > .file-bar > *");
    const nameHeight = buttons.offsetTop - name.offsetTop; // 0 when they share a line
    style.setProperty("--head-top", `${-nameHeight}px`);
    style.setProperty("--head-height", `${head.offsetHeight - nameHeight}px`);
  });
  observer.observe(head);
  return () => observer.disconnect();
};

export const FileHead = ({editor, name, buttons}: {editor: FileEditor; name: ReactNode; buttons: ReactNode}) => (
  <div className="file-head" ref={measureHead}>
    <div className="file-bar">
      <div>{name}</div>
      <div className="row">{buttons}</div>
    </div>
    <ConflictNotice editor={editor} />
    <ErrorLine error={editor.actionError} />
  </div>
);
