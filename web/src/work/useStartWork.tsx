import {useState, type ReactNode} from "react";
import {messageWithFiles} from "../../../shared/attachments";
import type {Card, CardClass} from "../../../shared/cards";
import type {CardMove, StartedWork, StartWorkRequest, WorkInfo} from "../../../shared/work";
import {postJson} from "../api";
import {useI18n} from "../i18n/context";
import {MessageField} from "../session/MessageField";
import {useSessionFields} from "../session/SessionFields";
import {useAttachments} from "../session/useAttachments";
import {agentMove, stageAgent} from "./card-work";
import {WorkPlace, type Place} from "./WorkPlace";

/**
 * What every start from a card asks: where it runs, the first message and the session's settings. The message names the card;
 * it speaks of statuses only for the move the session makes itself (`by_agent`), the rest are the panel's to write (SPEC-003).
 * The agent and that sentence are those of the stage the card is in while the session runs (SPEC-004): where `stay` takes it,
 * else where it is. They follow `stay` until edited by hand. `info`: null until it is loaded, nothing can start before;
 * nor while an attached file is not uploaded (`ready`).
 */

type Start = {view: ReactNode; ready: boolean; starting: boolean; status: ReactNode; start: (move: StartWorkRequest["move"]) => Promise<StartedWork>};

export const useStartWork = (card: Card, cls: CardClass, info: WorkInfo | null, stay: CardMove, lastAgent: string | null): Start => {
  const {t} = useI18n();
  const [picked, setPicked] = useState<Place | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const attachments = useAttachments([]);
  const place = picked ?? (info === null || info.blocked === null ? "worktree" : "main");
  const done = agentMove(cls, card, stay);
  const prompt = typed ?? t.workPrompt(card.id, `${info?.root ?? ""}/${card.path}`) + (done === null ? "" : `\n${t.byAgentPrompt(done.field, done.to)}`);
  const fields = useSessionFields({kind: "pick", exclude: null}, stageAgent(cls, card, stay, lastAgent));
  const start = async (move: StartWorkRequest["move"]): Promise<StartedWork> => {
    const body: StartWorkRequest = {place, move, prompt: messageWithFiles(prompt, attachments.paths), session: fields.settings()};
    setStarting(true);
    try {
      return await postJson<StartedWork>(`/api/work/${card.id}/start`, body);
    } finally {
      setStarting(false);
    }
  };
  const view = info === null ? null : (
    <>
      <WorkPlace cardId={card.id} info={info} place={place} onPlace={setPicked} />
      <MessageField id="work-prompt" rows={3} value={prompt} onChange={setTyped} attachments={attachments} />
      {fields.view}
    </>
  );
  return {view, ready: attachments.ready, starting, status: <p className="muted" role="status">{starting && place === "worktree" ? t.worktreeOpening : ""}</p>, start};
};
