import {useState} from "react";
import {messageOf, postJson} from "../api";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";

/** A card's worktree folder: its path, to copy, and to open in the file manager once it exists. */
export const FolderPath = ({cardId, path, exists}: {cardId: string; path: string; exists: boolean}) => {
  const {t} = useI18n();
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const copy = (): void => {
    navigator.clipboard.writeText(path).then(() => setCopied("yes"), () => setCopied("failed"));
  };
  const open = (): void => {
    postJson<{opened: string}>(`/api/work/${cardId}/open`, {}).then(() => setError(null), (failure: unknown) => setError(messageOf(failure)));
  };
  return (
    <>
      <code className="work-path">{path}</code>
      <div className="row">
        <button type="button" className="btn" onClick={copy}>{copied === "yes" ? t.copied : copied === "failed" ? t.copyFailed : t.copy}</button>
        {exists && <button type="button" className="btn" onClick={open}>{t.openFolder}</button>}
      </div>
      <ErrorLine error={error} />
    </>
  );
};
