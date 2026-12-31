import type {AccountUsage, LimitWindow} from "../../../shared/sessions";
import {usePolled} from "../api";
import {Chip, Empty, ErrorLine, Fill, Help, Loading, PageHead} from "../components/ui";
import {dateTime, duration, limitColor, percent, time, timeLeft, windowElapsed} from "../format";
import {useI18n} from "../i18n/context";

/**
 * Each Claude account's subscription limits — the 5-hour session window and the 7-day weekly one —
 * as `/usage` shows them. The server probes an account at most once a minute. Past 100 lines: the meter and
 * its two pages read as one.
 */

const USAGE_POLL_MS = 60_000;
const COLS = 2;
const DAY_SECONDS = 86_400;
const FIVE_HOUR_SECONDS = 5 * 3600;
const SEVEN_DAY_SECONDS = 7 * DAY_SECONDS;

type MeterProps = {
  label: string; limit: LimitWindow | null; checkedAt: string;
  windowSeconds: number; nowText: (elapsedSeconds: number) => string;
};

const Meter = ({label, limit, checkedAt, windowSeconds, nowText}: MeterProps) => {
  const {t} = useI18n();
  const checkedMs = new Date(checkedAt).getTime();
  const elapsed = limit === null || limit.resetsAt === null ? null : windowElapsed(limit.resetsAt, checkedMs, windowSeconds);
  // The same share shifts each mark back by its own width, so neither leaves the bar at its ends.
  const at = elapsed === null ? null : `${(elapsed / windowSeconds) * 100}%`;
  const place = at === null ? undefined : {left: at, transform: `translateX(-${at})`};
  return (
  <div className="limit">
    <div className="limit-head">
      <span className="muted">{label}</span>
      <strong>{limit === null ? "—" : percent(limit.percent, 0, t.locale)}</strong>
    </div>
    <div className="limit-bar" aria-hidden="true">
      <div className="bar">
        {limit !== null && <span style={{width: `${Math.min(100, limit.percent)}%`, background: limitColor(limit.percent)}} />}
      </div>
      {place !== undefined && <i className="limit-now" style={place} />}
    </div>
    {elapsed !== null && <span className="limit-now-text muted" style={place}>{nowText(elapsed)}</span>}
    <span className="muted">
      {limit === null ? t.windowNotReported : limit.resetsAt === null ? t.noReset
        : t.resetsAt(dateTime(limit.resetsAt, t.locale), timeLeft(limit.resetsAt, checkedMs, t.units))}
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
        <Meter label={t.fiveHours} limit={usage.fiveHour} checkedAt={usage.checkedAt} windowSeconds={FIVE_HOUR_SECONDS}
          nowText={(elapsed) => t.nowFiveHours(duration(elapsed, t.units))} />
        <Meter label={t.sevenDays} limit={usage.sevenDay} checkedAt={usage.checkedAt} windowSeconds={SEVEN_DAY_SECONDS}
          nowText={(elapsed) => t.nowSevenDays(Math.min(7, Math.floor(elapsed / DAY_SECONDS) + 1))} />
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
      <PageHead label={null} title={t.navAccounts} actions={<Help label={t.accountsHelp} text={t.accountsNote} />} />
      <AccountLimits />
    </>
  );
};
