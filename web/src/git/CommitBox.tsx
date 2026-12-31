import {useState} from "react";
import {useI18n} from "../i18n/context";
import type {GitActions} from "./useGitActions";

/** The commit message and the commit button; ⌘/Ctrl+Enter commits. Only staged changes go in. */

export const CommitBox = ({stagedCount, actions}: {stagedCount: number; actions: GitActions}) => {
  const {t} = useI18n();
  const [message, setMessage] = useState("");
  const ready = stagedCount > 0 && message.trim() !== "" && !actions.busy;
  const commit = (): void => {
    // The message is cleared only once git has taken it; a refusal leaves it for another try.
    actions.call({endpoint: "commit", body: {message}}).then(() => setMessage(""), actions.report);
  };
  return (
    <div className="git-commit">
      <textarea value={message} rows={4} placeholder={t.gitCommitPlaceholder} aria-label={t.gitCommitMessage}
        onChange={(event) => setMessage(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && ready) {
            event.preventDefault();
            commit();
          }
        }} />
      <button type="button" className={stagedCount > 0 ? "btn btn-primary" : "btn"} disabled={!ready} onClick={commit}>
        {stagedCount === 0 ? t.gitNothingStaged : t.gitCommitButton(stagedCount)}
      </button>
    </div>
  );
};
