import type {Card, CardClass} from "../../shared/cards.js";
import type {Language} from "../../shared/catalog.js";
import {noteOnCard} from "../cards/work.js";
import {agentModel, type StartSessionRequest} from "../../shared/sessions.js";
import {WORK_PROMPTS} from "../../shared/work-prompt.js";
import {ROOT} from "../config.js";
import {listAgents} from "../claude/agents.js";
import {isAgentStarted, noteAgentStarted} from "../sessions/source.js";
import {panelSettings, panelState, panelTurn} from "../sessions/manager.js";
import {dropQaResult, requireCard, requireWorktree} from "./card.js";
import {claimWork} from "./claim.js";
import {startInWorktree} from "./send-back.js";

/**
 * A stage's agent starting by itself once a card gets to a stage marked `auto` (SPEC-004, HD-007): only after a good turn
 * of a worktree session the panel started for the card ("Başlat", "Geri gönder" or this), on that session's account,
 * permission mode and effort, and on the agent's own model, else the one the chain began with (MD-031).
 * A chain runs from where the human last acted; each stage starts at most once in it, so `doing → review → doing` waits for the human at the second `doing`.
 * A chain of an agent's `work start` runs too, and hands its mark on: none of its sessions may start other work (HD-021).
 * shortcut: chains live in memory, so a restarted panel starts nothing by itself (as HD-007 wants).
 * Past 100 lines on purpose: the rules of a chain read together.
 */

/** `model`: the one the human started the chain with; a stage's agent on its own model does not change it. */
type Chain = {stages: string[]; model: StartSessionRequest["model"]};

/** Session id → its chain, with the stages it has worked in. */
const chains = new Map<string, Chain>();

/** The stage the card is in; null without a flow. */
export const stageOf = (card: Card, cls: CardClass): string | null => {
  const field = cls.settings?.work?.field;
  const stage = field === undefined ? undefined : card.data[field];
  return typeof stage === "string" ? stage : null;
};

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const warn = (message: string, sessionId: string, cardId: string, error: unknown): void =>
  console.warn(message, {sessionId, cardId, error: messageOf(error)});

/** The card says why nothing started (the warning alone is in a log nobody reads); the card itself may be the problem, so that stays a warning. */
const tellCard = async (sessionId: string, cardId: string, error: unknown): Promise<void> => {
  try {
    await noteOnCard((await requireCard(cardId)).card.path, `auto-start: ${messageOf(error).replace(/\s+/g, " ")}`);
  } catch (noteError) {
    warn("cannot note on the card why no agent started by itself", sessionId, cardId, noteError);
  }
};

/** The human acted: the session's chain starts at the card's stage now. Never throws: the session runs already. */
export const beginChain = async (sessionId: string, cardId: string): Promise<void> => {
  try {
    const {card, cls} = await requireCard(cardId);
    const stage = stageOf(card, cls);
    const settings = panelSettings(sessionId);
    if (settings === null) {
      throw new Error("the panel did not start this session");
    }
    chains.set(sessionId, {stages: stage === null ? [] : [stage], model: settings.model});
  } catch (error) {
    warn("cannot start a chain: no agent will start by itself after this session", sessionId, cardId, error);
  }
};

/** The first message of a session the server starts on a card, working in `stage`. */
export const promptFor = (card: Card, cls: CardClass, stage: string | null, language: Language): string => {
  const text = WORK_PROMPTS[language];
  const work = cls.settings?.work ?? null;
  const done = stage === null ? undefined : work?.by_agent?.[stage];
  return [text.work(card.id, `${ROOT}/${card.path}`),
    ...(work === null || done === undefined ? [] : [text.byAgent(work.field, done)])].join("\n");
};

/** After a good turn of a chain's session (and the review move that may follow it): the stage's agent, when `auto` and new to the chain. */
export const startNext = async (sessionId: string, cardId: string, panelUrl: string): Promise<void> => {
  const chain = chains.get(sessionId);
  const settings = panelSettings(sessionId);
  // A message that waited in the queue may have started the next turn by now, or the human stopped the session.
  if (chain === undefined || settings === null || panelTurn(sessionId) !== "done" || panelState(sessionId)?.liveness !== "panel_idle") {
    return;
  }
  try {
    const {card, cls} = await requireCard(cardId);
    const stage = stageOf(card, cls);
    const agents = cls.settings?.work?.agents ?? {};
    if (stage === null || !Object.hasOwn(agents, stage) || chain.stages.includes(stage) || cls.settings?.work?.auto?.includes(stage) !== true) {
      return;
    }
    const next = await claimWork(cardId, async () => {
      const {worktree} = await requireWorktree(cardId);
      // Claude Code runs a missing agent as its default one and says nothing: no session starts unattended like that.
      const agent = (await listAgents(worktree.path)).find(({name}) => name === agents[stage]);
      if (agent === undefined) {
        throw new Error(`the agent ${agents[stage]} of stage ${stage} is not in the worktree's .claude/agents nor in ~/.claude/agents`);
      }
      const request: StartSessionRequest = {...settings, agent: agent.name, model: agentModel(agent) ?? chain.model, prompt: promptFor(card, cls, stage, "en"), resumeId: null};
      return startInWorktree(request, worktree, panelUrl);
    });
    const qaError = await dropQaResult({card, cls}, agents[stage]);
    if (qaError !== null) {
      await tellCard(next, cardId, new Error(qaError));
    }
    if (isAgentStarted(sessionId)) {
      noteAgentStarted(next);
    }
    chains.delete(sessionId);
    chains.set(next, {...chain, stages: [...chain.stages, stage]});
  } catch (error) {
    warn("cannot start the next stage's agent by itself", sessionId, cardId, error);
    await tellCard(sessionId, cardId, error);
  }
};
