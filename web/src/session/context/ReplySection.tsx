import type {ApiUsage, ContextUsage} from "../../../../shared/context";
import {percent, tokens} from "../../format";
import {useI18n} from "../../i18n/context";

/**
 * The last reply's own usage as the API billed it, how much of its input the prompt cache served,
 * and what re-sending this context would cost the 5-hour limit once the cache has expired.
 */

const TOKENS_PER_MILLION = 1_000_000;

const cacheHit = (api: ApiUsage, locale: string): string => {
  const input = api.input_tokens + api.cache_creation_input_tokens + api.cache_read_input_tokens;
  return input === 0 ? "—" : percent((api.cache_read_input_tokens / input) * 100, 1, locale);
};

const Cell = ({label, value}: {label: string; value: string}) => (
  <div className="cell ctx-kv">
    <span className="label">{label}</span>
    <strong>{value}</strong>
  </div>
);

export const ReplySection = ({usage}: {usage: ContextUsage}) => {
  const {t} = useI18n();
  const api = usage.apiUsage;
  const quota = usage.coldResumeQuota;
  return (
    <>
      {api === null ? <p className="muted">{t.ctxNoReply}</p> : (
        <div className="grid cols-5">
          <Cell label={t.ctxReply.cacheRead} value={tokens(api.cache_read_input_tokens)} />
          <Cell label={t.ctxReply.cacheWrite} value={tokens(api.cache_creation_input_tokens)} />
          <Cell label={t.ctxReply.input} value={tokens(api.input_tokens)} />
          <Cell label={t.ctxReply.output} value={tokens(api.output_tokens)} />
          <Cell label={t.ctxReply.cacheHit} value={cacheHit(api, t.locale)} />
        </div>
      )}
      {quota !== undefined && (
        <p className="muted">{t.ctxColdResume(((usage.totalTokens / TOKENS_PER_MILLION) * quota.percentPerMillionTokens).toLocaleString(t.locale, {minimumFractionDigits: 1, maximumFractionDigits: 1}),
          quota.percentPerMillionTokens.toLocaleString(t.locale), quota.minPercent.toLocaleString(t.locale))}</p>
      )}
    </>
  );
};
