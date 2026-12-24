import type {StartedMeeting, StartMeetingRequest} from "../../shared/decisions.js";
import {withFields} from "../../shared/markdown.js";
import {loadCardIndex} from "../cards/load.js";
import {rewriteCard} from "../cards/rewrite.js";
import {createCard} from "../cards/write.js";
import {listAgents} from "../claude/agents.js";
import {ROOT} from "../config.js";
import {fail} from "../http.js";
import {planStart, startPlanned} from "../sessions/start-request.js";

/**
 * A meeting started from the panel (docs/spec.md §5): its card (agenda as the body, participants,
 * rounds, running), then its moderator, a panel session running `/of-meeting <id>`, whose id the
 * card gets. Every check runs before the card is written.
 */
export const startMeeting = async (request: StartMeetingRequest, panelUrl: string): Promise<StartedMeeting> => {
  const index = await loadCardIndex();
  if (!index.classes.some((cls) => cls.path === request.classPath && cls.settings?.role === "meeting")) {
    fail(400, `${request.classPath} is not a meeting class (index.yaml role: meeting)`);
  }
  const known = (await listAgents(ROOT)).map(({name}) => name);
  const unknown = request.participants.filter((name) => !known.includes(name));
  if (unknown.length > 0) {
    fail(400, `unknown agents: ${unknown.join(", ")}; known: ${known.join(", ")}`);
  }
  const start = {...request.session, prompt: "/of-meeting", resumeId: null};
  const plan = await planStart(start);
  const card = await createCard({classPath: request.classPath, title: request.title, fields: {}, body: ""});
  await rewriteCard(card.path, (text) =>
    `${withFields(text, {participants: request.participants, max_rounds: request.maxRounds, status: "running"})}\n${request.agenda}\n`);
  const sessionId = await startPlanned({...start, prompt: `/of-meeting ${card.id}`}, plan, panelUrl).catch(async (error: unknown) => {
    // No moderator: the card must not claim the meeting runs.
    await rewriteCard(card.path, (text) => withFields(text, {status: "cancelled"}));
    throw error;
  });
  // The moderator takes seconds to start, so it cannot have touched the card yet.
  await rewriteCard(card.path, (text) => withFields(text, {session: sessionId}));
  return {id: card.id, sessionId};
};
