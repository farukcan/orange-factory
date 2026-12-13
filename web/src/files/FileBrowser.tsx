import type {FileTree as Tree} from "../../../shared/files";
import {usePolled} from "../api";
import {Empty, ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import {FileTree} from "./FileTree";
import {FileViewer} from "./FileViewer";
import type {GuardedOpen} from "./useGuardedOpen";

/** The project's files beside the open one. Selection lives in the owner's `useGuardedOpen`. */

export const FileBrowser = ({files}: {files: GuardedOpen}) => {
  const {t} = useI18n();
  const tree = usePolled<Tree>("/api/files/tree", 0);
  return (
    <div className="file-browser">
      <div className="file-side">
        <ErrorLine error={tree.error} />
        {tree.data === null ? <Loading /> : (
          <>
            <FileTree entries={tree.data.entries} selected={files.selected} onSelect={files.open} />
            {tree.data.truncated && <p className="muted">{t.treeTruncated}</p>}
          </>
        )}
        <button type="button" className="btn" onClick={tree.reload}>{t.refreshList}</button>
      </div>
      <div className="file-main">
        {files.selected === null ? <Empty text={t.pickFile} />
          : <FileViewer key={files.selected} path={files.selected} onDirtyChange={files.onDirtyChange} onOpen={files.open} />}
      </div>
    </div>
  );
};
