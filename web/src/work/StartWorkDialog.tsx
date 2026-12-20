import {useState} from "react";
import type {Card, CardClass} from "../../../shared/cards";
import type {StartedWork, StartWorkRequest, WorkInfo} from "../../../shared/work";
import {postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import {useSessionFields} from "../session/SessionFields";
import {agentMove, cardMove, stageAgent} from "./card-work";
import {WorkPlace, type Place} from "./WorkPlace";

/**
 * Starts a session from a card: where it runs, its settings, the first message and whether the card
 * moves once it runs. The message names the card; it speaks of statuses only for the move the session makes itself
 * (`by_agent`), the rest are the panel's to write, from the class's `work` map (SPEC-003). The agent and that sentence are
 * those of the stage the card stays in while the session runs (SPEC-004), so they follow the move box until edited by hand.
 */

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
  const [place, setPlace] = useState<Place>(info.blocked === null ? "worktree" : "main");
  const [typed, setTyped] = useState<string | null>(null);
  const [moveCard, setMoveCard] = useState(true);
  const [starting, setStarting] = useState(false);
  const stay = moveCard ? move : null;
  const done = agentMove(cls, card, stay);
  const prompt = typed ?? t.workPrompt(card.id, `${info.root}/${card.path}`) + (done === null ? "" : `\n${t.byAgentPrompt(done.field, done.to)}`);
  const fields = useSessionFields({kind: "pick", exclude: null}, stageAgent(cls, card, stay, lastAgent));
  const start = async (): Promise<void> => {
    const body: StartWorkRequest = {place, moveCard: moveCard && move !== null, prompt: prompt.trim(), session: fields.settings()};
    setStarting(true);
    try {
      onStarted(await postJson<StartedWork>(`/api/work/${card.id}/start`, body));
    } finally {
      setStarting(false);
    }
  };
  return (
    <Dialog title={t.startWorkOn(card.id)} confirmLabel={t.start} destructive={false} onConfirm={start} onClose={onClose}>
      <WorkPlace cardId={card.id} info={info} place={place} onPlace={setPlace} />
      <label className="label" htmlFor="work-prompt">{t.message}</label>
      <textarea id="work-prompt" rows={3} value={prompt} onChange={(event) => setTyped(event.target.value)} />
      {fields.view}
      {move !== null && (
        <label className="work-move">
          <input type="checkbox" checked={moveCard} onChange={(event) => setMoveCard(event.target.checked)} /> {t.moveCard(move.from, move.to)}
        </label>
      )}
      <p className="muted" role="status">{starting && place === "worktree" ? t.worktreeOpening : ""}</p>
    </Dialog>
  );
};
