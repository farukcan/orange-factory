import type {Card} from "../../../../shared/cards";
import {useI18n} from "../../i18n/context";
import {CardLink} from "../cells";

/** Cards as bars from `timeline.start` to `timeline.end` (or one day), on one shared date scale. */

type Span = {card: Card; from: number; to: number};
const DAY = 86_400_000;

/** A `YYYY-MM-DD…` value as a UTC day; anything else is no date. */
const dayOf = (value: unknown): number | null => {
  const time = typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value) ? Date.parse(value.slice(0, 10)) : NaN;
  return Number.isNaN(time) ? null : time;
};

export const Timeline = ({cards, start, end}: {cards: Card[]; start: string; end: string | null}) => {
  const {t} = useI18n();
  const spans = cards.flatMap((card): Span[] => {
    const from = dayOf(card.data[start]);
    const to = end === null ? null : dayOf(card.data[end]);
    return from === null ? [] : [{card, from, to: Math.max(from, to ?? from) + DAY}];
  }).sort((a, b) => a.from - b.from);
  if (spans.length === 0) {
    return <p className="muted">{t.noDates(start)}</p>;
  }
  const min = Math.min(...spans.map((span) => span.from));
  const max = Math.max(...spans.map((span) => span.to));
  const percent = (time: number): string => `${((time - min) / (max - min)) * 100}%`;
  const label = (time: number): string => new Date(time).toLocaleDateString(t.locale, {timeZone: "UTC", day: "2-digit", month: "short", year: "numeric"});
  return (
    <div className="card-view">
      <p className="spread mono-id"><span>{label(min)}</span><span>{label(max - DAY)}</span></p>
      <div className="timeline">
        {spans.map((span) => (
          <div key={span.card.path} className="timeline-row">
            <CardLink card={span.card} />
            <div className="timeline-track">
              <span className="timeline-bar" style={{left: percent(span.from), width: percent(min + span.to - span.from)}}
                title={`${label(span.from)} – ${label(span.to - DAY)}`} />
            </div>
          </div>
        ))}
      </div>
      {spans.length < cards.length && <p className="muted">{t.undated(cards.length - spans.length, start)}</p>}
    </div>
  );
};
