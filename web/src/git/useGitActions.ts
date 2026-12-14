import {useState} from "react";
import type {GitActionResult, GitWrite} from "../../../shared/git";
import {postJson} from "../api";

/**
 * The page's git writes. One at a time (`busy` disables the other buttons); git's own output is
 * kept as the notice, a refusal as the error, and the status is reloaded either way. `call`
 * rethrows so a Dialog can keep its error; `fire` is for plain buttons and records it here, as
 * `report` does for a caller that handles success itself.
 */

export type GitActions = {
  busy: boolean;
  error: string | null;
  notice: string | null;
  call: (write: GitWrite) => Promise<void>;
  fire: (write: GitWrite) => void;
  report: (failure: unknown) => void;
};

export const useGitActions = (onDone: () => void): GitActions => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const call = async ({endpoint, body}: GitWrite): Promise<void> => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await postJson<GitActionResult>(`/api/git/${endpoint}`, body);
      setNotice(result.output === "" ? `${endpoint}: tamam` : result.output);
    } finally {
      setBusy(false);
      onDone();
    }
  };
  const report = (failure: unknown): void => setError(failure instanceof Error ? failure.message : String(failure));
  const fire = (write: GitWrite): void => {
    call(write).catch(report);
  };
  return {busy, error, notice, call, fire, report};
};
