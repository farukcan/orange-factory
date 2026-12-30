import type {Closing} from "./closing.js";
import type {SessionSettings} from "./sessions.js";

/**
 * Work started from a card (docs/spec.md §4 "Worktree"): its workspace is a git worktree on the
 * branch `of/<CARD>` plus the sessions that ran there. Nothing about it is stored: git and the
 * transcripts say it all.
 */

/** A git worktree of the project other than its main folder. */
export type Worktree = {
  path: string;
  branch: string | null;
  // The card whose branch it is; null for a worktree the panel did not open (read-only in the panel).
  cardId: string | null;
  // The branch it was opened from.
  base: string | null;
  // False once its folder is gone (merged and removed): its sessions stay listed, read-only.
  present: boolean;
};

/**
 * Why a project cannot open a worktree: no git repository; the panel does not run in the repository's
 * main folder; HEAD is on no branch; nothing is committed yet.
 */
export type WorkBlock = "no_git" | "not_main_folder" | "detached_head" | "no_commit";

/** What the start dialog and the card show before and after a worktree is opened. */
export type WorkInfo = {
  // The project's main folder, where the cards are.
  root: string;
  path: string;
  branch: string;
  base: string | null;
  open: boolean;
  // `worktree.setup` of .orange-factory/config.yaml, run once in a new worktree.
  setup: string | null;
  // ~/.orange-factory does not exist yet: opening the worktree creates it.
  createsHome: boolean;
  // Null when this project can open a worktree.
  blocked: WorkBlock | null;
  // A merge or discard of its branch that was cut off, to be finished; else null.
  unfinished: Closing | null;
};

export const PLACES = ["worktree", "main"] as const;

/** The card field a QA result stands in (`passed` or `failed`, MD-042), and the agent that writes it: the panel empties the field when it starts that agent. */
export const QA_FIELD = "qa";
export const QA_AGENT = "qa";

/** `move`: what the card does once the session runs: the class's `work.start`, the stage it was dropped on, or nothing. */
export type StartWorkRequest = {place: (typeof PLACES)[number]; move: "start" | {to: string} | null; prompt: string; session: SessionSettings};

/** `target`: a session of the card's worktree, or null for a new one there. `session`: its settings when it has to be started or resumed. */
export type SendBackRequest = {target: string | null; message: string; session: SessionSettings};

/** `cardError`: the session runs, but the card could not be moved, its old QA result not removed, or an agent's start not noted on it. */
export type StartedWork = {sessionId: string; cardError: string | null};

/** A status the panel wrote on a card, or null when the class's `work` map has no move for it. */
export type CardMove = {from: string; to: string} | null;
