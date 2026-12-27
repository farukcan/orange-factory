import {useEffect, useState, type ReactNode, type RefObject} from "react";
import type {FileView} from "../../../../shared/files";
import {ApiError, getJson, messageOf} from "../../api";
import {ErrorLine, Loading} from "../../components/ui";
import {useI18n} from "../../i18n/context";
import {LazyPreview} from "./LazyPreview";
import {peekDoc} from "./peek-doc";
import {PeekLink} from "./PeekLink";

/** A link to a markdown file of the project that shows its title and first lines on hover (PeekLink). */

type Props = {id: string | undefined; path: string; root: RefObject<HTMLDivElement | null>; onOpen: () => void; children: ReactNode};
// Its own fetch, not usePolled: "not found" needs the status, not only the message.
type Read = {kind: "loading"} | {kind: "file"; file: FileView} | {kind: "missing"} | {kind: "failed"; error: string};

const FilePeek = ({id, path}: {id: string; path: string}) => {
  const {t} = useI18n();
  const [read, setRead] = useState<Read>({kind: "loading"});
  useEffect(() => {
    getJson<FileView>(`/api/files/file?path=${encodeURIComponent(path)}`).then(
      (file) => setRead({kind: "file", file}),
      (failure: unknown) => setRead(failure instanceof ApiError && failure.status === 404 ? {kind: "missing"} : {kind: "failed", error: messageOf(failure)}),
    );
  }, [path]);
  const text = read.kind === "file" ? read.file.text : null;
  const doc = text === null ? null : peekDoc(path, text);
  return (
    <>
      <div id={id} className="card-peek-head">
        {read.kind === "missing" ? <span>{t.fileNotFound(path)}</span> : (
          <>
            <span className="mono-id">{path}</span>
            {doc !== null && <strong>{doc.title}</strong>}
          </>
        )}
      </div>
      {read.kind === "loading" && <Loading />}
      {read.kind === "failed" && <ErrorLine error={read.error} />}
      {read.kind === "file" && read.file.text === null && <ErrorLine error={read.file.tooLarge ? t.tooLarge : t.binaryFile} />}
      {/* Inert, as a card's preview. */}
      {doc !== null && <div inert><LazyPreview path={path} text={doc.body} onOpen={null} /></div>}
    </>
  );
};

export const FileRefLink = ({id, path, root, onOpen, children}: Props) => (
  <PeekLink root={root} peek={(headId) => <FilePeek id={headId} path={path} />}
    link={({onClick, ...peek}) => <button type="button" id={id} className="md-link" {...peek} onClick={() => { onClick(); onOpen(); }}>{children}</button>} />
);
