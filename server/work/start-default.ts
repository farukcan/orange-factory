import {agentModel, type StartSessionRequest} from "../../shared/sessions.js";
import type {StartedWork} from "../../shared/work.js";
import {nextMove} from "../cards/work.js";
import {listAgents} from "../claude/agents.js";
import {claudeConfigDirs} from "../claude/config.js";
import {ROOT} from "../config.js";
import {fail} from "../http.js";
import {panelLanguage} from "../panel-language.js";
import {isAgentStarted} from "../sessions/source.js";
import {allSessions} from "../sessions/summary.js";
import {promptFor, stageOf} from "./auto-start.js";
import {requireCard} from "./card.js";
import {startWork} from "./start.js";

/**
 * `orange-factory work start <CARD>` (MD-032): "Başlat" pressed on an untouched dialog, always in the worktree. The defaults
 * mirror the dialog's (web/src/work/useStartWork.tsx, web/src/session/SessionFields.tsx): change them together.
 */

const DEFAULT_MODEL: StartSessionRequest["model"] = "opus";

/** With several accounts the caller names one: a default would spend from an account nobody chose. */
const accountOf = (account: string | null): string => {
  const known = claudeConfigDirs();
  if (account === null && known.length > 1) {
    return fail(400, `several Claude accounts, pick one with --account: ${known.join(", ")}`);
  }
  return account ?? known[0] ?? fail(409, "no Claude account on this machine: run `claude` once and log in");
};

/** The agent of the last session started in the card's worktree. */
const lastAgent = async (cardId: string): Promise<string | null> =>
  (await allSessions()).filter((session) => session.worktree?.cardId === cardId)
    .sort((a, b) => a.firstSeenAt.localeCompare(b.firstSeenAt)).at(-1)?.agent ?? null;

/**
 * `caller`: the agent's session the command was run in, null for the human. One an agent started is refused, its chain's
 * sessions too, so agents cannot start each other without end (HD-017, HD-021): a brake against accidents, not a security boundary.
 */
export const startDefault = async (cardId: string, account: string | null, caller: string | null, panelUrl: string): Promise<StartedWork> => {
  if (caller !== null && isAgentStarted(caller)) {
    return fail(403, `an agent started this session (${caller}), so it may not start other work; ask the human to start ${cardId}`);
  }
  const configDir = accountOf(account);
  const {card, cls} = await requireCard(cardId);
  const move = nextMove(cls, card.data, "start");
  const stage = move?.to ?? stageOf(card, cls);
  const name = (stage === null ? undefined : cls.settings?.work?.agents?.[stage]) ?? await lastAgent(cardId);
  const agent = (await listAgents(ROOT)).find((option) => option.name === name);
  return startWork(cardId, {
    place: "worktree", move: move === null ? null : "start", prompt: promptFor(card, cls, stage, await panelLanguage()),
    session: {configDir, model: agentModel(agent) ?? DEFAULT_MODEL, agent: agent?.name ?? null, permissionMode: "auto", effort: null},
  }, caller, panelUrl);
};
