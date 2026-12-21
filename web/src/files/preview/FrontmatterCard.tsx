import {useI18n} from "../../i18n/context";
import type {Frontmatter} from "../../../../shared/markdown";
import {FmGrid, FmValue} from "./FrontmatterValue";

/**
 * The frontmatter above a markdown preview. The fields every kind of file leads with are lifted out
 * of the grid: the title or name as the headline, the id or slug under it, the description as
 * the summary, and the state fields (status, model) as badges. Everything else
 * follows in a key/value grid.
 */

const HEADLINE = ["title", "name"];
const IDENTITY = ["id", "slug"];
const SUMMARY = ["description"];
const BADGES = ["status", "model"];

// Known values get a fill; text on the orange fill is --on-accent (styles/theme.css).
const TONE = new Map<string, string>(Object.entries({
  draft: "alu", review: "yellow", approved: "blue", done: "green", pending: "accent", decided: "green",
  opus: "ink", sonnet: "ink", haiku: "ink",
}));

type Field = {key: string; text: string};

/** The keys among `keys` that hold a non-empty string, in that order. */
const stringFields = (data: Record<string, unknown>, keys: string[]): Field[] => keys.flatMap((key) => {
  const value = data[key];
  return typeof value === "string" && value !== "" ? [{key, text: value}] : [];
});

const stringAt = (data: Record<string, unknown>, keys: string[]): Field | null => stringFields(data, keys)[0] ?? null;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const Kicker = ({count, identity}: {count: number; identity: string | null}) => (
  <div className="fm-kicker">
    <span className="fm-hatch" aria-hidden="true" />
    <span>{useI18n().t.frontmatterFields(count)}</span>
    {identity !== null && <code className="fm-identity">{identity}</code>}
  </div>
);

export const FrontmatterCard = ({frontmatter}: {frontmatter: Exclude<Frontmatter, {kind: "none"}>}) => {
  const {t} = useI18n();
  if (frontmatter.kind === "invalid") {
    return (
      <section className="fm-card">
        <Kicker count={0} identity={null} />
        <p className="error-line">{t.frontmatterInvalid(frontmatter.error)}</p>
        <pre className="fm-raw">{frontmatter.raw}</pre>
      </section>
    );
  }
  const data = frontmatter.data;
  if (!isRecord(data)) {
    return <section className="fm-card"><Kicker count={1} identity={null} /><div className="fm-body"><FmValue value={data} depth={0} /></div></section>;
  }
  const headline = stringAt(data, HEADLINE);
  const identity = stringAt(data, IDENTITY);
  const summary = stringAt(data, SUMMARY);
  const badges = stringFields(data, BADGES);
  const lifted = new Set([headline?.key, identity?.key, summary?.key, ...badges.map((badge) => badge.key)]);
  const rest = Object.entries(data).filter(([key]) => !lifted.has(key));
  return (
    <section className="fm-card">
      <div className="fm-head">
        <Kicker count={Object.keys(data).length} identity={identity === null || identity.text === headline?.text ? null : identity.text} />
        {headline !== null && <h1 className="fm-title">{headline.text}</h1>}
        {summary !== null && <p className="fm-summary">{summary.text}</p>}
        {badges.length > 0 && (
          <div className="fm-badges">
            {badges.map(({key, text}) => (
              <span key={key} className="fm-badge">
                <span className="fm-badge-key" lang="en">{key}</span>
                <span className={`fm-badge-value tone-${TONE.get(text) ?? "plain"}`}>{text}</span>
              </span>
            ))}
          </div>
        )}
      </div>
      {rest.length > 0 && <FmGrid entries={rest} depth={0} />}
    </section>
  );
};
