import type {Worktree} from "./work.js";

/**
 * HTTP contract of Claude Code sessions, accounts and hooks: plain data, shared by server and web UI.
 * Past 100 lines on purpose: one contract file is easier to keep in step than several.
 */

/** A panel message waiting for a terminal session's hook (server/hooks/inbox.mts). */
export type QueuedMessage = {id: string; sessionId: string; text: string; queuedAt: string};

export type SessionLiveness = "panel_running" | "panel_idle" | "terminal_active" | "inactive";

/** panel: started by this panel (noted in .orange-factory/cache/panel-sessions/); terminal: anything else. */
export type SessionSource = "panel" | "terminal";

export type ModelUsage = {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  costUSD: number;
};

/** How a panel session's last turn ended. */
export type TurnResult = "done" | "stopped" | "error";

/**
 * A session waiting for the human after a turn that changed files (docs/spec.md §4 "Tur sonu");
 * `unknown`: the panel did not see the turn end. `files`: how many it left changed, null when git could not say.
 */
export type SessionTurn = {state: TurnResult | "unknown"; files: number | null};

export type SessionSummary = {
  sessionId: string;
  source: SessionSource;
  // The Claude account it runs on, as a config dir: "~/.claude", "~/.claude-secondary".
  configDir: string;
  // Custom title (/rename or the panel), else Claude Code's own title, else the first prompt; null before any.
  title: string | null;
  // The title is that first prompt: the web UI may name such a session after its card.
  titleIsPrompt: boolean;
  // The agent it last ran as (`--agent`); null for none.
  agent: string | null;
  // The worktree it runs in; null in the project's main folder.
  worktree: Worktree | null;
  firstSeenAt: string;
  lastActivityAt: string;
  liveness: SessionLiveness;
  turn: SessionTurn | null;
  costUSD: number | null;
  models: ModelUsage[];
};

export type JsonValue = string | number | boolean | null | JsonValue[] | {[key: string]: JsonValue};

// `images`: URLs of the pictures in the transcript line (pasted by the user, or a tool's output).
// `via: "panel"`: a message the panel queued for a terminal session, delivered by its hook.
export type TimelineEvent =
  | {kind: "user"; id: string; at: string; text: string; via: "prompt" | "panel"; images: string[]}
  | {kind: "assistant"; id: string; at: string; text: string}
  // `input`: the call's arguments, long strings cut and project paths made relative.
  | {kind: "tool"; id: string; at: string; tool: string; input: {[key: string]: JsonValue}}
  | {kind: "tool_result"; id: string; at: string; toolUseId: string; isError: boolean; text: string; images: string[]};

export type PermissionRequest = {id: string; sessionId: string; toolName: string; input: unknown; createdAt: string};

/** `answer`: AskUserQuestion only, its answers (question text → chosen labels, or the human's own text); the bridge allows the call with them. */
export type PermissionDecision = {behavior: "allow"} | {behavior: "deny"; message: string} | {behavior: "answer"; answers: Record<string, string>};

export type SessionState = {sessionId: string; configDir: string; liveness: SessionLiveness; exitInfo: string | null};

export type SessionStreamMessage =
  // `hidden`: older events left out of the first batch of a long session.
  | {type: "events"; events: TimelineEvent[]; hidden: number}
  | {type: "state"; state: SessionState}
  | {type: "permission"; request: PermissionRequest}
  | {type: "permission_resolved"; id: string}
  // Messages queued for a terminal session that its hook has not delivered yet.
  | {type: "queue"; messages: QueuedMessage[]}
  // A transcript line that could not be read, or the reason the stream ended.
  | {type: "stream_error"; message: string};

export type MessageDelivery = {delivery: "stdin"} | {delivery: "queued"; message: QueuedMessage};

// `claude --model` aliases, `--permission-mode` choices the panel offers, `--effort` levels.
export const MODELS = ["opus", "fable", "sonnet", "haiku"] as const;
export const PERMISSION_MODES = ["auto", "manual", "acceptEdits", "plan"] as const;
export const EFFORTS = ["low", "medium", "high", "xhigh", "max"] as const;

// `configDir` picks the account of a new session. A resumed one (`resumeId`) runs on its own when it is
// null, or is copied to the account it names and resumed there. `agent`/`effort`: null leaves them to Claude Code.
export type StartSessionRequest = {
  prompt: string;
  configDir: string | null;
  resumeId: string | null;
  model: (typeof MODELS)[number];
  agent: string | null;
  permissionMode: (typeof PERMISSION_MODES)[number];
  effort: (typeof EFFORTS)[number] | null;
};

/** An agent a session can start as. `model`: what its file names (any text); null for none or `inherit`. */
export type AgentOption = {name: string; model: string | null};

/** The agent's model when the panel offers it; null leaves the choice to the caller (MD-031). */
export const agentModel = (agent: AgentOption | undefined): StartSessionRequest["model"] | null =>
  MODELS.find((model) => model === agent?.model) ?? null;

/** What every panel start takes besides its prompt (and the session it resumes). */
export type SessionSettings = Omit<StartSessionRequest, "prompt" | "resumeId">;

/** One subscription rate-limit window as Claude Code's `get_usage` reports it. */
export type LimitWindow = {
  percent: number;
  // ISO 8601; null when the server names no reset.
  resetsAt: string | null;
};

/**
 * A Claude account's plan limits. `limits`: the 5-hour session window and the 7-day weekly one
 * (null when the server reports no such window). `no_plan`: not signed in to a subscription (no
 * login, or an API key). `error`: why the account could not be read.
 */
export type AccountUsage = {configDir: string; checkedAt: string} & (
  | {status: "limits"; plan: string | null; fiveHour: LimitWindow | null; sevenDay: LimitWindow | null}
  | {status: "no_plan"}
  | {status: "error"; error: string}
);

/**
 * `quiet`: not finished and silent for ACTIVE_WINDOW_MS — in a long tool or API call, or left behind
 * by a terminal session that closed (its transcript cannot tell which). `stopped`: stopped by the
 * user, or left unfinished when its panel session's process exited.
 */
export type SubagentStatus = "running" | "quiet" | "finished" | "stopped";

/** A subagent a session started; its transcript sits beside the session's, in `<id>/subagents/`. */
export type SubagentSummary = {
  agentId: string;
  agentType: string;
  description: string;
  // The Agent call in the session's transcript that started it.
  toolUseId: string | null;
  status: SubagentStatus;
  startedAt: string;
  lastActivityAt: string;
  // Model and context in use (tokens) of its last reply, as SessionStatus has them; null before its first.
  model: string | null;
  contextTokens: number | null;
};

/**
 * A shell or Monitor a session left running in the background. `unseen`: a terminal session's, whose transcript shows
 * no end; Claude Code does not always write one, so it may be over.
 */
export type BackgroundTask = {
  id: string;
  kind: "shell" | "monitor";
  // Its description, or the command when it has none.
  label: string;
  startedAt: string;
  status: "running" | "unseen";
};

/** What a session's status line shows, read from its transcript (a panel session's background tasks: from its process). */
export type SessionStatus = {
  // Home shortened to "~".
  cwd: string | null;
  gitBranch: string | null;
  model: string | null;
  // Input of the last reply (fresh + cache read + cache write): the context in use, in tokens.
  contextTokens: number | null;
  permissionMode: string | null;
  subagents: SubagentSummary[];
  background: BackgroundTask[];
};

/** The inbox hooks of this project (server/hooks/install.ts). */
export type HooksStatus = "missing" | "outdated" | "installed";

/** A message a session search found (docs/spec.md §4 "Arama"); `agentId`: in that subagent's transcript. */
export type SearchHit = {agentId: string | null; eventId: string; at: string; kind: "user" | "assistant"; snippet: string};

/** A session with matching messages: how many, and the first few. */
export type SessionSearchResult = {sessionId: string; total: number; hits: SearchHit[]};

/** The events around one event, for a jump to an old message; `hidden`: the older ones left out. */
export type EventWindow = {events: TimelineEvent[]; hidden: number};
