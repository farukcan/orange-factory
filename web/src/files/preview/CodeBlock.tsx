import {useState} from "react";
import {useI18n} from "../../i18n/context";
import {highlighted} from "./highlight";

/** A fenced code block: highlighted, its language labelled, copyable. */

export const CodeBlock = ({code, lang}: {code: string; lang: string | null}) => {
  const {t} = useI18n();
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const html = highlighted(code, lang);
  const copy = (): void => {
    navigator.clipboard.writeText(code).then(() => setCopied("yes"), () => setCopied("failed"));
  };
  return (
    <div className="md-code">
      <div className="md-code-bar">
        <span lang="en">{lang ?? "text"}</span>
        <button type="button" onClick={copy}>{copied === "yes" ? t.copied : copied === "failed" ? t.copyFailed : t.copy}</button>
      </div>
      {/* highlight.js escapes the code it returns; unknown languages render as plain text. */}
      <pre>{html === null ? <code>{code}</code> : <code className="hljs" dangerouslySetInnerHTML={{__html: html}} />}</pre>
    </div>
  );
};
