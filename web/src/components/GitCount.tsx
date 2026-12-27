import type {GitStatus} from "../../../shared/git";
import {usePolled} from "../api";
import {useI18n} from "../i18n/context";
import {Count} from "./ui";

/**
 * Badge of the Git nav item: the number of uncommitted files, as the Git page counts them. It polls here
 * so that only the badge redraws; on an error there is no badge (the Git page shows the error).
 */
export const GitCount = () => {
  const {t} = useI18n();
  const {data, error} = usePolled<GitStatus>("/api/git/status", 4000);
  if (error !== null || data === null || data.changes.length === 0) {
    return null;
  }
  const count = `${data.changes.length}${data.truncated ? "+" : ""}`;
  return <Count className="count" value={count} label={t.gitUncommitted(count)} />;
};
