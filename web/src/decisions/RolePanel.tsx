import type {Card, CardIndex} from "../../../shared/cards";
import {shortId} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, sessionHref} from "../router";
import {SessionView} from "../session/SessionView";
import {fieldText, roleOf} from "./cards";
import {ContestButton} from "./ContestButton";
import {HumanDecisionForm} from "./HumanDecisionForm";
import {NoticeList} from "./NoticesContext";

/**
 * Above a card of a class with a role: the human's part in it. Decide a pending HD, contest an active
 * MD, follow a running meeting (its moderator's live session, where a message reaches the participants).
 */

const MeetingSession = ({card}: {card: Card}) => {
  const {t} = useI18n();
  const sessionId = fieldText(card.data.session);
  if (sessionId === "") {
    return null;
  }
  return card.data.status === "running"
    ? <SessionView key={sessionId} sessionId={sessionId} focus={null} onStarted={(id) => navigate(sessionHref(id))} />
    : <p className="muted"><a href={sessionHref(sessionId)}>{t.moderatorSession(shortId(sessionId))}</a></p>;
};

export const RolePanel = ({card, index}: {card: Card; index: CardIndex}) => {
  const role = roleOf(index, card);
  if (role === "meeting") {
    return <MeetingSession card={card} />;
  }
  if (role !== "human-decision" && role !== "meeting-decision") {
    return null;
  }
  return (
    <>
      <NoticeList />
      {role === "human-decision" && card.data.status === "pending" && <HumanDecisionForm card={card} primary>{null}</HumanDecisionForm>}
      {role === "meeting-decision" && card.data.status === "active" && <div className="row"><ContestButton card={card} /></div>}
    </>
  );
};
