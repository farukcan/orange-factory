import {useState} from "react";
import {useI18n} from "../i18n/context";

/** Copies `text` and says on itself whether it did. */
export const CopyButton = ({text, className}: {text: string; className: string}) => {
  const {t} = useI18n();
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const copy = (): void => {
    navigator.clipboard.writeText(text).then(() => setCopied("yes"), () => setCopied("failed"));
  };
  return <button type="button" className={className} onClick={copy}>{copied === "yes" ? t.copied : copied === "failed" ? t.copyFailed : t.copy}</button>;
};
