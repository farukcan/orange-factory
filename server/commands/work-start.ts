import {request} from "node:http";
import os from "node:os";
import path from "node:path";
import type {StartedWork} from "../../shared/work.js";
import {HOST, ROOT} from "../config.js";
import {fail} from "../http.js";
import {ownPanels, PANELS_DIR} from "../panels.js";

/**
 * `orange-factory work start <CARD> [--account <dir>]` (MD-032): asks the project's open panel to start the card's work.
 * The panel fills in everything else, so a CLI pinned to an older version cannot drift from it.
 */

type Answer = {status: number; body: string};

/** `~/.claude-x` as the panel names it: the shell has already expanded the `~`. */
export const accountName = (typed: string, home: string): string => {
  const dir = typed.replace(/\/+$/, "");
  return dir.startsWith(`${home}/`) ? `~/${path.relative(home, dir)}` : dir;
};

/**
 * No time limit: a new worktree's setup may take 10 minutes, and giving up early invites a second start.
 * node:http, because `fetch` gives up on its own after 5 minutes without an answer.
 */
const post = (port: number, route: string, body: object): Promise<Answer> => new Promise((resolve, reject) => {
  const lost = (error: NodeJS.ErrnoException): void => reject(new Error(error.code === "ECONNREFUSED"
    ? `the panel on port ${port} has just closed; nothing was started`
    : `lost the panel on port ${port} before it answered (${error.message}); the session may have started: look at the card in the panel before trying again`));
  const sent = request({host: HOST, port, path: route, method: "POST", headers: {"content-type": "application/json"}}, (response) => {
    const chunks: Buffer[] = [];
    response.on("data", (chunk: Buffer) => chunks.push(chunk));
    response.on("error", lost);
    response.on("end", () => resolve({status: response.statusCode ?? 0, body: Buffer.concat(chunks).toString("utf8")}));
  });
  sent.on("error", lost);
  sent.end(JSON.stringify(body));
});

const requirePanel = async (dir: string): Promise<number> => {
  const {open, unreachable} = await ownPanels(dir, ROOT, fetch);
  if (open.length > 1) {
    throw new Error(`${open.length} panels are open for ${ROOT} (ports ${open.map(({port}) => port).join(", ")}); close all but one`);
  }
  // Even beside one that answers: a second panel does not know the first one's sessions.
  if (unreachable.length > 0) {
    throw new Error(`cannot reach a panel of ${ROOT} (${unreachable.join("; ")}); in a sandbox, its network rules must allow ${HOST}`);
  }
  return open[0]?.port ?? fail(409, `no panel is open for ${ROOT}; open it with \`orange-factory\` in that folder`);
};

/** The panel's own error text, or what came back when it is not one (a panel too old to know the route). */
const refusal = ({status, body}: Answer): string => {
  try {
    const {error} = JSON.parse(body) as {error?: unknown};
    if (typeof error === "string") {
      return error;
    }
  } catch {
    // Not JSON: told below, with the body.
  }
  return `the panel answered ${status}: ${body.slice(0, 200)}${status === 404 ? "; it may be an older version, restart it" : ""}`;
};

/** The agent's session the command runs in, null in the human's own terminal. The panel cannot limit an agent it cannot name. */
const callerSession = (): string | null => (process.env.CLAUDECODE === undefined ? null
  : process.env.CLAUDE_CODE_SESSION_ID ?? fail(400, "run by an agent, but CLAUDE_CODE_SESSION_ID is not set; ask the human to start the card"));

const start = async (cardId: string, account: string | null): Promise<StartedWork> => {
  const caller = callerSession();
  const port = await requirePanel(PANELS_DIR);
  console.error(`orange-factory: starting ${cardId} in the panel on port ${port}; a new worktree can take minutes`);
  const answer = await post(port, `/api/work/${encodeURIComponent(cardId)}/start-default`,
    {account: account === null ? null : accountName(account, os.homedir()), caller});
  if (answer.status !== 200) {
    throw new Error(refusal(answer));
  }
  return JSON.parse(answer.body) as StartedWork;
};

/** Only the session id goes to stdout. A card that did not move is no failed start: exit 0, so a script does not try again. */
export const workStartCommand = async (cardId: string, account: string | null): Promise<number> => {
  try {
    const {sessionId, cardError} = await start(cardId, account);
    console.log(sessionId);
    if (cardError !== null) {
      console.error(`orange-factory: session ${sessionId} started, but ${cardId} was not updated: ${cardError}`);
    }
    return 0;
  } catch (error) {
    console.error(`orange-factory: ${(error as Error).message}`);
    return 1;
  }
};
