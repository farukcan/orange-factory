import type {ModelUsage, SessionSummary} from "../../../shared/sessions";
import {SessionName} from "../components/SessionName";
import {Empty, Loading, PageHead, SectionTitle, Stat, StackedBar} from "../components/ui";
import {dateTime, tokens, usd} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, sessionHref} from "../router";
import {SessionsError, useSessions} from "../session/SessionsContext";

/**
 * Spend as Claude Code accounts it (`cost-state` in each transcript, API list prices), by model
 * and by session. On a subscription it is not billed; it shows what burns the usage limit.
 */

const MODEL_COLORS = ["var(--accent)", "var(--blue)", "var(--yellow)", "var(--green)", "var(--ink)"];

const byModel = (sessions: SessionSummary[]): ModelUsage[] => {
  const totals = new Map<string, ModelUsage>();
  for (const usage of sessions.flatMap((session) => session.models)) {
    const sum = totals.get(usage.model);
    totals.set(usage.model, sum === undefined ? usage : {
      model: usage.model,
      inputTokens: sum.inputTokens + usage.inputTokens,
      outputTokens: sum.outputTokens + usage.outputTokens,
      cacheReadTokens: sum.cacheReadTokens + usage.cacheReadTokens,
      cacheWriteTokens: sum.cacheWriteTokens + usage.cacheWriteTokens,
      costUSD: sum.costUSD + usage.costUSD,
    });
  }
  return [...totals.values()].sort((a, b) => b.costUSD - a.costUSD);
};

const costOf = (sessions: SessionSummary[]): number => sessions.reduce((sum, session) => sum + (session.costUSD ?? 0), 0);

/** All-time and this month's spend; a session counts in the month of its last activity. */
export const spendTotals = (sessions: SessionSummary[]): {total: number; thisMonth: number} => {
  const month = new Date().toISOString().slice(0, 7);
  return {total: costOf(sessions), thisMonth: costOf(sessions.filter((session) => session.lastActivityAt.startsWith(month)))};
};

export const Usage = () => {
  const {t} = useI18n();
  const sessions = useSessions().sessions.data;
  if (sessions === null) {
    return <><SessionsError /><Loading /></>;
  }
  const {total, thisMonth} = spendTotals(sessions);
  const models = byModel(sessions);
  const ranked = [...sessions].sort((a, b) => (b.costUSD ?? 0) - (a.costUSD ?? 0));
  const costed = sessions.filter((session) => session.costUSD !== null).length;
  return (
    <>
      <PageHead label={t.navUsage} title={t.usageTitle} actions={null} />
      <div className="grid cols-4">
        <Stat index={1} label={t.total} value={usd(total)} note={t.totalNote} dot={0} />
        <Stat index={2} label={t.thisMonth} value={usd(thisMonth)} note={t.thisMonthNote} dot={1} />
        <Stat index={3} label={t.navSessions} value={String(sessions.length)} note={t.sessionsNote} dot={2} />
        <Stat index={4} label={t.perSession} value={usd(costed === 0 ? null : total / costed)} note={t.costedSessions(costed)} dot={3} />
      </div>
      <SectionTitle letter="A" title={t.byModel} />
      <StackedBar parts={models.map((usage, index) => ({key: usage.model, label: usage.model, value: usage.costUSD, color: MODEL_COLORS[index % MODEL_COLORS.length]}))} />
      <div className="table-scroll">
        <table className="table">
          <thead><tr><th>{t.model}</th><th className="num">{t.ctxReply.input}</th><th className="num">{t.ctxReply.output}</th><th className="num">{t.ctxReply.cacheRead}</th><th className="num">{t.ctxReply.cacheWrite}</th><th className="num">{t.cost}</th></tr></thead>
          <tbody>
            {models.map((usage, index) => (
              <tr key={usage.model}>
                <td><span className="swatch" style={{background: MODEL_COLORS[index % MODEL_COLORS.length]}} /> {usage.model}</td>
                <td className="num">{tokens(usage.inputTokens)}</td><td className="num">{tokens(usage.outputTokens)}</td>
                <td className="num">{tokens(usage.cacheReadTokens)}</td><td className="num">{tokens(usage.cacheWriteTokens)}</td>
                <td className="num">{usd(usage.costUSD)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SectionTitle letter="B" title={t.bySession} />
      {ranked.length === 0 ? <Empty text={t.noSessions} /> : (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>{t.sessionName}</th><th>{t.sourceColumn}</th><th>{t.account}</th><th className="num">{t.lastActivity}</th><th className="num">{t.cost}</th></tr></thead>
            <tbody>
              {ranked.map((session) => (
                <tr key={session.sessionId} className="link-row" onClick={() => navigate(sessionHref(session.sessionId))}>
                  <td><SessionName session={session} /></td>
                  <td>{t.source[session.source]}</td>
                  <td className="mono-id">{session.configDir}</td>
                  <td className="num">{dateTime(session.lastActivityAt, t.locale)}</td>
                  <td className="num">{usd(session.costUSD)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted">{t.costSource}</p>
    </>
  );
};
