import {useState} from "react";
import type {Card, CardClass} from "../../../shared/cards";
import type {StartedWork, WorkInfo} from "../../../shared/work";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import {cardMove} from "./card-work";
import {useStartWork} from "./useStartWork";

/** Starts a session from a card's page (useStartWork); the card makes its class's `work.start` move once it runs, unless the box is off. */

type Props = {
  card: Card;
  cls: CardClass;
  info: WorkInfo;
  lastAgent: string | null;
  onStarted: (started: StartedWork) => void;
  onClose: () => void;
};

export const StartWorkDialog = ({card, cls, info, lastAgent, onStarted, onClose}: Props) => {
  const {t} = useI18n();
  const move = cardMove(cls, card, "start");
  const [moveCard, setMoveCard] = useState(true);
  const stay = moveCard ? move : null;
  const work = useStartWork(card, cls, info, stay, lastAgent);
  return (
    <Dialog title={t.startWorkOn(card.id)} confirmLabel={t.start} destructive={false} blocked={!work.ready}
      onConfirm={async () => onStarted(await work.start(stay === null ? null : "start"))} onClose={onClose}>
      {work.view}
      {move !== null && (
        <label className="work-move">
          <input type="checkbox" checked={moveCard} onChange={(event) => setMoveCard(event.target.checked)} /> {t.moveCard(move.from, move.to)}
        </label>
      )}
      {work.status}
    </Dialog>
  );
};
