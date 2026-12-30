import type {Card, CardClass} from "../../../shared/cards";
import type {StartedWork, WorkInfo} from "../../../shared/work";
import {usePolled} from "../api";
import {Dialog} from "../components/Dialog";
import {ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import {useSessions} from "../session/SessionsContext";
import {isWorking, workSessions} from "./card-work";
import {useStartWork} from "./useStartWork";

/** A card moved by hand to a stage marked `auto` (HD-014): start that stage's agent and move it, only move it, or leave it where it is. */

type Props = {
  card: Card;
  cls: CardClass;
  from: string;
  to: string;
  onStarted: (started: StartedWork) => void;
  onMoveOnly: () => void;
  onClose: () => void;
};

export const MoveStartDialog = ({card, cls, from, to, onStarted, onMoveOnly, onClose}: Props) => {
  const {t} = useI18n();
  const info = usePolled<WorkInfo>(`/api/work/${card.id}`, 0);
  const work = useStartWork(card, cls, info.data, {from, to}, null);
  // The session this dialog is starting is not one to wait for.
  const working = isWorking(workSessions(useSessions().sessions.data ?? [], card.id)) && !work.starting;
  return (
    <Dialog title={t.moveStartTitle(card.id, from, to)} titleAsWritten confirmLabel={t.moveAndStart} destructive={false} blocked={info.data === null || working || !work.ready}
      other={{label: t.moveOnly, onClick: onMoveOnly}} onConfirm={async () => onStarted(await work.start({to}))} onClose={onClose}>
      {working && <p className="work-warning" role="status">{t.moveStartWorking}</p>}
      {info.data === null && info.error === null && <Loading />}
      <ErrorLine error={info.error} />
      {work.view}
      {work.status}
    </Dialog>
  );
};
