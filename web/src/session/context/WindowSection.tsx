import type {ContextUsage} from "../../../../shared/context";
import {StackedBar} from "../../components/ui";
import {dateTime, percent, tokens} from "../../format";
import {useI18n} from "../../i18n/context";
import type {Dict} from "../../i18n/tr";
import {categoryColor, windowParts} from "./context-categories";

/**
 * The window at a glance: how full it is and where auto-compaction starts, the window as one bar
 * (the compaction reserve is its right end), and every category as a table that is the bar's
 * legend and its exact numbers at once.
 */

const compactNote = (usage: ContextUsage, t: Dict): string =>
  !usage.isAutoCompactEnabled || usage.autoCompactThreshold === undefined ? t.ctxCompactOff
    : t.ctxCompactAt(tokens(usage.autoCompactThreshold), tokens(Math.max(0, usage.autoCompactThreshold - usage.totalTokens)));

const windowShare = (value: number, window: number, locale: string): string => percent((value / window) * 100, 1, locale);

export const WindowSection = ({usage}: {usage: ContextUsage}) => {
  const {t} = useI18n();
  return (
  <>
    <div className="ctx-hero">
      <strong className="ctx-pct">{percent(usage.percentage, 0, t.locale)}</strong>
      <span>{tokens(usage.totalTokens)} / {tokens(usage.maxTokens)} token</span>
      <span className="muted">{compactNote(usage, t)}</span>
      {usage.rawMaxTokens !== usage.maxTokens && <span className="muted">{t.ctxModelWindow(tokens(usage.rawMaxTokens))}</span>}
      {usage.lastCompactedAt !== undefined && <span className="muted">{t.ctxLastCompact(dateTime(usage.lastCompactedAt, t.locale))}</span>}
    </div>
    <div className="ctx-window"><StackedBar parts={windowParts(usage.categories)} /></div>
    <div className="table-scroll">
      <table className="table ctx-table">
        <thead><tr><th>{t.ctxColumns.category}</th><th>{t.ctxColumns.state}</th><th className="num">{t.ctxColumns.tokens}</th><th className="num">{t.ctxColumns.window}</th></tr></thead>
        <tbody>
          {usage.categories.map((category) => (
            <tr key={category.id ?? category.name}>
              <td><span className="swatch" style={{background: categoryColor(category)}} />{category.name}</td>
              <td className="muted">{t.ctxKind[category.kind]}</td>
              <td className="num">{tokens(category.tokens)}</td>
              <td className="num">{category.kind === "deferred" ? "—" : windowShare(category.tokens, usage.maxTokens, t.locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
  );
};
