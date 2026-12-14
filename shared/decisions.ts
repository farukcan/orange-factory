import type {SessionSettings} from "./sessions.js";

/** Decision and meeting card classes (docs/spec.md §5): installing them, deciding, contesting, meetings. */

export type InstallDecisionsRequest = {folder: string};

/** Class folders and skills `decisions install` created, and those already there (left as they were). */
export type InstallReport = {created: string[]; existing: string[]};

export type DecideRequest = {id: string; decision: string; note: string};
export type ContestRequest = {id: string; note: string};

/**
 * Who heard of a decision: no one (the card names no session), the session itself (it runs: stdin, or
 * its inbox hook), or no one yet: it is closed, the message waits in its inbox and the panel can
 * resume it with that message instead.
 */
export type DecisionNotice =
  | {kind: "none"}
  | {kind: "sent"; sessionId: string}
  | {kind: "waiting"; sessionId: string; messageId: string; text: string};

/** A meeting from the panel: its card (agenda as the body) and its moderator, a panel session running `/of-meeting <id>`. */
export type StartMeetingRequest = {
  classPath: string;
  title: string;
  agenda: string;
  participants: string[];
  maxRounds: number;
  session: SessionSettings;
};

export type StartedMeeting = {id: string; sessionId: string};
