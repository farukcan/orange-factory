import {CopyButton} from "../../components/CopyButton";
import {highlighted} from "./highlight";

/** A fenced code block: highlighted, its language labelled, copyable. */

export const CodeBlock = ({code, lang}: {code: string; lang: string | null}) => {
  const html = highlighted(code, lang);
  return (
    <div className="md-code">
      <div className="md-code-bar">
        <span lang="en">{lang ?? "text"}</span>
        <CopyButton text={code} className="" />
      </div>
      {/* highlight.js escapes the code it returns; unknown languages render as plain text. */}
      <pre>{html === null ? <code>{code}</code> : <code className="hljs" dangerouslySetInnerHTML={{__html: html}} />}</pre>
    </div>
  );
};
