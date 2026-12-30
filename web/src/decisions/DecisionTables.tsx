import type {Card} from "../../../shared/cards";
import {CardLink} from "../cards/cells";
import {Chip, Empty} from "../components/ui";
import {dateTime} from "../format";
import {useI18n} from "../i18n/context";
import {cardHref} from "../router";
import {fieldText} from "./cards";
import {ContestButton} from "./ContestButton";

/** Decisions already made: the human's, the meetings' (contestable while active) and the agents'. */

const MeetingLink = ({id}: {id: string}) => (id === "" ? null : <a className="mono-id" href={cardHref(id)}>{id}</a>);

export const DecidedTable = ({cards}: {cards: Card[]}) => {
  const {t} = useI18n();
  return cards.length === 0 ? <Empty text={t.noneHere} /> : (
    <div className="table-scroll">
      <table className="table">
        <thead><tr><th>{t.navDecisions}</th><th>{t.colDecision}</th><th>{t.colDecidedAt}</th></tr></thead>
        <tbody>
          {cards.map((card) => (
            <tr key={card.path}>
              <td><CardLink card={card} /></td>
              <td>{fieldText(card.data.decision) || <Chip tone="neutral"><span className="as-written">{fieldText(card.data.status)}</span></Chip>}</td>
              <td className="mono-id">{fieldText(card.data.decided_at) === "" ? "" : dateTime(fieldText(card.data.decided_at), t.locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const MeetingDecisionTable = ({cards}: {cards: Card[]}) => {
  const {t} = useI18n();
  return cards.length === 0 ? <Empty text={t.noneHere} /> : (
    <div className="table-scroll">
      <table className="table">
        <thead><tr><th>{t.tabMeeting}</th><th>{t.colStatus}</th><th>{t.colMeeting}</th><th /></tr></thead>
        <tbody>
          {cards.map((card) => (
            <tr key={card.path}>
              <td><CardLink card={card} /></td>
              <td><Chip tone={card.data.status === "contested" ? "waiting" : "neutral"}><span className="as-written">{fieldText(card.data.status)}</span></Chip></td>
              <td><MeetingLink id={fieldText(card.data.meeting)} /></td>
              <td>{card.data.status === "active" ? <ContestButton card={card} /> : <span className="muted">{fieldText(card.data.contest_note)}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const AgentDecisionTable = ({cards}: {cards: Card[]}) => {
  const {t} = useI18n();
  return cards.length === 0 ? <Empty text={t.noneHere} /> : (
    <div className="table-scroll">
      <table className="table">
        <thead><tr><th>{t.tabAgent}</th><th>{t.colStatus}</th><th>{t.colAgent}</th><th>{t.colCreated}</th></tr></thead>
        <tbody>
          {cards.map((card) => (
            <tr key={card.path}>
              <td><CardLink card={card} /></td>
              <td><Chip tone="neutral"><span className="as-written">{fieldText(card.data.status)}</span></Chip></td>
              <td>{fieldText(card.data.agent)}</td>
              <td className="mono-id">{fieldText(card.data.created)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
