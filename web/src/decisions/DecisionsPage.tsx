import {useState} from "react";
import {byRecent} from "../cards/cells";
import {useCards} from "../cards/CardsContext";
import {Empty, Loading, PageHead, Tabs} from "../components/ui";
import {useI18n} from "../i18n/context";
import {cardsWithRole, fieldText, pendingHumanDecisions} from "./cards";
import {AgentDecisionTable, DecidedTable, MeetingDecisionTable} from "./DecisionTables";
import {DecisionContext} from "./DecisionContext";
import {HumanDecisionForm} from "./HumanDecisionForm";
import {InstallDecisions} from "./InstallDecisions";
import {NoticeList} from "./NoticesContext";

/** 02 Decisions: human decisions waiting (answered in place), then those made, the meetings' and the agents'. */

type Tab = "pending" | "decided" | "meeting" | "agent";

export const DecisionsPage = () => {
  const {t} = useI18n();
  const {index} = useCards();
  const [tab, setTab] = useState<Tab>("pending");
  if (index === null) {
    return <Loading />;
  }
  const pending = pendingHumanDecisions(index);
  const decided = cardsWithRole(index, "human-decision").filter((card) => card.data.status !== "pending")
    .sort((a, b) => fieldText(b.data.decided_at).localeCompare(fieldText(a.data.decided_at)));
  return (
    <>
      <PageHead index="02" label={t.navDecisions} title={t.decisionsTitle} actions={null} />
      {!index.classes.some((cls) => cls.settings?.role === "human-decision") && <InstallDecisions />}
      <NoticeList />
      <Tabs active={tab} onChange={setTab} tabs={[
        {id: "pending", label: t.tabPending(pending.length)}, {id: "decided", label: t.tabDecided},
        {id: "meeting", label: t.tabMeeting}, {id: "agent", label: t.tabAgent},
      ]} />
      {tab === "pending" && (pending.length === 0 ? <Empty text={t.noPending} />
        : pending.map((card) => <HumanDecisionForm key={card.path} card={card}><DecisionContext card={card} /></HumanDecisionForm>))}
      {tab === "decided" && <DecidedTable cards={decided} />}
      {tab === "meeting" && <MeetingDecisionTable cards={cardsWithRole(index, "meeting-decision").sort(byRecent)} />}
      {tab === "agent" && <AgentDecisionTable cards={cardsWithRole(index, "agent-decision").sort(byRecent)} />}
    </>
  );
};
