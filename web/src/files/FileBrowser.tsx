import {useEffect, useRef, useState} from "react";
import type {FileTree as Tree} from "../../../shared/files";
import {usePolled} from "../api";
import {Empty, ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import {ContentSearch} from "./ContentSearch";
import {FileTree} from "./FileTree";
import {FileViewer} from "./FileViewer";
import type {GuardedOpen} from "./useGuardedOpen";

/**
 * The project's files beside the open one (above it on a narrow screen), found by name (the tree) or by content. Both stay mounted
 * so a switch keeps each one's search. Selection lives in the owner's `useGuardedOpen`.
 */

export const FileBrowser = ({files}: {files: GuardedOpen}) => {
  const {t} = useI18n();
  const tree = usePolled<Tree>("/api/files/tree", 0);
  const [byContent, setByContent] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  // With the list above the file (narrow, styles/files.css) a pick would open it below the screen: the page goes to it.
  // Before the editor gets a search hit's place, so it centres that line from here.
  useEffect(() => {
    const file = main.current;
    if (file !== null && files.selected !== null && file.offsetTop > (file.previousElementSibling as HTMLElement).offsetTop) {
      file.scrollIntoView();
    }
  }, [files.selected, files.reveal]);
  return (
    <div className="file-browser">
      <div className="file-side">
        <span className="mode-toggle" role="group" aria-label={t.searchMode}>
          <button type="button" className={byContent ? "btn" : "btn btn-ink"} aria-pressed={!byContent} onClick={() => setByContent(false)}>{t.searchByName}</button>
          <button type="button" className={byContent ? "btn btn-ink" : "btn"} aria-pressed={byContent} onClick={() => setByContent(true)}>{t.searchByContent}</button>
        </span>
        <ErrorLine error={tree.error} />
        {/* The content search reads the tree's list: past its cap both miss the same files. */}
        {tree.data?.truncated === true && <p className="muted">{t.treeTruncated}</p>}
        <div className="file-pane" hidden={byContent}>
          {tree.data === null ? <Loading /> : <FileTree entries={tree.data.entries} selected={files.selected} onSelect={files.open} />}
          <button type="button" className="btn" onClick={tree.reload}>{t.refreshList}</button>
        </div>
        <div className="file-pane" hidden={!byContent}>
          <ContentSearch selected={files.selected} reveal={files.reveal} onOpenAt={files.openAt} />
        </div>
      </div>
      <div className="file-main" ref={main}>
        {files.selected === null ? <Empty text={t.pickFile} />
          : <FileViewer key={files.selected} path={files.selected} reveal={files.reveal} onDirtyChange={files.onDirtyChange} onOpen={files.open} />}
      </div>
    </div>
  );
};
