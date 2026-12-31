import {useCards} from "../cards/CardsContext";
import {useI18n} from "../i18n/context";
import {pendingHumanDecisions} from "./cards";
import {DecisionContext} from "./DecisionContext";
import {HumanDecisionForm} from "./HumanDecisionForm";
import {NoticeList} from "./NoticesContext";

/** The overview's first part: human decisions waiting, answered in place. */
export const OverviewDecisions = () => {
  const {t} = useI18n();
  const {index} = useCards();
  const pending = index === null ? [] : pendingHumanDecisions(index);
  return (
    <>
      <NoticeList />
      {pending.length > 0 && (
        <section className="panel-section">
          <p className="label">{t.decisionsWaiting(pending.length)}</p>
          {pending.map((card) => <HumanDecisionForm key={card.path} card={card} primary={false}><DecisionContext card={card} /></HumanDecisionForm>)}
        </section>
      )}
    </>
  );
};
