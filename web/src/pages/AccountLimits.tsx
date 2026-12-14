import type {AccountUsage, LimitWindow} from "../../../shared/sessions";
import {usePolled} from "../api";
import {Chip, Empty, ErrorLine, Fill, Loading, PageHead} from "../components/ui";
import {dateTime, limitColor, time, timeLeft} from "../format";
import {useI18n} from "../i18n/context";

/**
 * Each Claude account's subscription limits — the 5-hour session window and the 7-day weekly one —
 * as `/usage` shows them. The server probes an account at most once a minute.
 */

const USAGE_POLL_MS = 60_000;
const COLS = 2;

const Meter = ({label, limit, checkedAt}: {label: string; limit: LimitWindow | null; checkedAt: string}) => {
  const {t} = useI18n();
  return (
  <div className="limit">
    <div className="limit-head">
      <span className="muted">{label}</span>
      <strong>{limit === null ? "—" : `%${Math.round(limit.percent)}`}</strong>
    </div>
    <div className="bar" aria-hidden="true">
      {limit !== null && <span style={{width: `${Math.min(100, limit.percent)}%`, background: limitColor(limit.percent)}} />}
    </div>
    <span className="muted">
      {limit === null ? t.windowNotReported : limit.resetsAt === null ? t.noReset
        : t.resetsAt(dateTime(limit.resetsAt, t.locale), timeLeft(limit.resetsAt, new Date(checkedAt).getTime(), t.units))}
    </span>
  </div>
  );
};

const AccountCard = ({usage}: {usage: AccountUsage}) => {
  const {t} = useI18n();
  return (
  <div className="cell limit-cell">
    <div className="limit-title">
      <strong>{usage.configDir}</strong>
      {usage.status === "limits" && usage.plan !== null && <Chip tone="neutral">{usage.plan}</Chip>}
      <span className="muted">{t.checkedAt(time(usage.checkedAt, t.locale))}</span>
    </div>
    {usage.status === "limits" && (
      <>
        <Meter label={t.fiveHours} limit={usage.fiveHour} checkedAt={usage.checkedAt} />
        <Meter label={t.sevenDays} limit={usage.sevenDay} checkedAt={usage.checkedAt} />
      </>
    )}
    {usage.status === "no_plan" && <p className="muted">{t.noPlan}</p>}
    {usage.status === "error" && <ErrorLine error={usage.error} />}
  </div>
  );
};

/** The limit cards alone, for the accounts page and the overview. */
export const AccountLimits = () => {
  const {t} = useI18n();
  const usage = usePolled<AccountUsage[]>("/api/claude-configs/usage", USAGE_POLL_MS);
  if (usage.data === null) {
    return usage.error === null ? <Loading /> : <ErrorLine error={usage.error} />;
  }
  if (usage.data.length === 0) {
    return <Empty text={t.noAccountFound} />;
  }
  return (
    <>
      <ErrorLine error={usage.error} />
      <div className={`grid cols-${COLS}`}>
        {usage.data.map((account) => <AccountCard key={account.configDir} usage={account} />)}
        <Fill count={usage.data.length} cols={COLS} />
      </div>
    </>
  );
};

export const AccountsPage = () => {
  const {t} = useI18n();
  return (
    <>
      <PageHead index="08" label={t.navAccounts} title={t.accountsTitle} actions={null} />
      <p className="muted">{t.accountsNote}</p>
      <AccountLimits />
    </>
  );
};
