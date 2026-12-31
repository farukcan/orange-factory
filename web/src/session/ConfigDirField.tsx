import {useState} from "react";
import type {AccountUsage, LimitWindow} from "../../../shared/sessions";
import {usePolled} from "../api";
import {ErrorLine} from "../components/ui";
import {percent} from "../format";
import {useI18n} from "../i18n/context";
import type {Dict} from "../i18n/tr";

/**
 * Which Claude account a session runs on: a config dir, "~/.claude" or one run as
 * `CLAUDE_CONFIG_DIR=~/.claude-<name> claude`. The server lists the accounts it finds; the first is
 * the choice until the user picks another. A resumed session runs on its own account, unless it is
 * moved to another (its transcript is copied there).
 */

export type AccountMode = {kind: "pick"; exclude: string | null} | {kind: "own"};

export type ConfigDirChoice = {dirs: string[] | null; error: string | null; value: string | null; pick: (configDir: string) => void};

/** The accounts on offer, without `exclude` (the account a moved session leaves). */
export const useConfigDir = (exclude: string | null): ConfigDirChoice => {
  const all = usePolled<string[]>("/api/claude-configs", 0);
  const [picked, setPicked] = useState<string | null>(null);
  const dirs = all.data === null ? null : all.data.filter((dir) => dir !== exclude);
  return {dirs, error: all.error, value: picked ?? dirs?.[0] ?? null, pick: setPicked};
};

/** The chosen account, or an error saying why there is none. */
export const requireConfigDir = (choice: ConfigDirChoice, t: Dict): string => {
  if (choice.value !== null) {
    return choice.value;
  }
  throw new Error(choice.error ?? (choice.dirs === null ? t.accountsLoading : t.noAccounts));
};

/** How full the chosen account's plan windows are, so a session is not started on one that is used up. */
export const AccountLimit = ({configDir}: {configDir: string | null}) => {
  const {t} = useI18n();
  const usage = usePolled<AccountUsage[]>("/api/claude-configs/usage", 0);
  const account = usage.data?.find((candidate) => candidate.configDir === configDir);
  const share = (limit: LimitWindow | null): string => (limit === null ? "—" : percent(limit.percent, 0, t.locale));
  return (
    <p className="muted">
      {usage.error !== null || account?.status === "error" ? t.limitsUnreadable : account === undefined ? t.readingLimits
        : account.status === "no_plan" ? t.noPlan : `${t.fiveHours} ${share(account.fiveHour)} · ${t.sevenDays} ${share(account.sevenDay)}`}
    </p>
  );
};

export const ConfigDirSelect = ({id, choice}: {id: string; choice: ConfigDirChoice}) => (
  <>
    <select id={id} value={choice.value ?? ""} disabled={choice.dirs === null} onChange={(event) => choice.pick(event.target.value)}>
      {(choice.dirs ?? []).map((dir) => <option key={dir} value={dir}>{dir}</option>)}
    </select>
    <ErrorLine error={choice.error} />
  </>
);
