import type {FlowMove} from "../../../shared/cards";
import type {flowTr} from "./flow.tr";

/** English strings of the flow page, like flow.tr.ts. */

const moves: Record<FlowMove, string> = {
  start: "Start", review: "To review", send_back: "Send back", merge: "Merge", discard: "Discard", by_agent: "Agent done",
};

export const flowEn: typeof flowTr = {
  navFlow: "Flow",
  flowHelp: "About the flow",
  flowIntro: "A row is a stage. Move columns: the stage a card in that stage goes to when the event happens. Agent: the agent a session starts as in that stage; auto: the agent starts by itself when a worktree session the panel started from the card ends its turn without an error and the card gets to that stage; when you move the card there on the kanban, the panel asks.",
  flowNone: "No class has a flow to edit: classes without a role whose kanban or work field is an enum show up here.",
  flowMoves: moves,
  flowStage: "Stage",
  flowCards: "Cards",
  flowInitial: "Initial",
  flowAuto: "Auto",
  flowNoMove: "—",
  flowUp: (stage: string) => `${stage} up`,
  flowDown: (stage: string) => `${stage} down`,
  flowRemove: "Delete",
  flowHasCards: (count: number) => `${count} ${count === 1 ? "card is" : "cards are"} in this stage: move them first.`,
  flowIsInitial: "New cards start in this stage: make another stage the initial one first.",
  flowMissingAgent: (name: string) => `${name} (not found)`,
  flowAutoNeedsAgent: "Pick an agent first",
  flowNewStage: "new stage",
  flowAddStage: "Add stage",
  flowSave: "Save",
  flowSaved: "Saved.",
  flowUnsaved: (classPath: string) => `Unsaved changes to the flow of ${classPath} will be lost.`,
};
