import type {Card} from "../../../shared/cards";
import type {FileView} from "../../../shared/files";
import {splitMarkdown} from "../../../shared/markdown";
import {usePolled} from "../api";
import {ErrorLine, Loading} from "../components/ui";
import {LazyPreview} from "../files/preview/LazyPreview";
import {useI18n} from "../i18n/context";

/** A card's body rendered, without its fields; read again when the file changes. */
export const CardBody = ({card: {path, modifiedAt}}: {card: Card}) => {
  const {t} = useI18n();
  const {data, error} = usePolled<FileView>(`/api/files/file?path=${encodeURIComponent(path)}&at=${encodeURIComponent(modifiedAt)}`, 0);
  if (error !== null) {
    return <ErrorLine error={error} />;
  }
  if (data === null) {
    return <Loading />;
  }
  if (data.text === null) {
    return <ErrorLine error={data.tooLarge ? t.tooLarge : t.binaryFile} />;
  }
  return <LazyPreview path={path} text={splitMarkdown(data.text).body} onOpen={null} />;
};
