import type {SessionTurn} from "../../../shared/sessions";
import type {WorkBlock} from "../../../shared/work";
import type {workTr} from "./work.tr";

/** English strings of work started from a card, like work.tr.ts. */

const blocked: Record<WorkBlock, string> = {
  no_git: "This project is not a git repository, so no worktree can be opened.",
  not_main_folder: "The panel does not run in the repository's main folder (it is in a subfolder or a worktree); start it there to open worktrees.",
  detached_head: "The main folder is on no branch (detached HEAD); switch to one to open a worktree.",
  no_commit: "The repository has no commit yet; a worktree can be opened after the first one.",
};

const turn: Record<SessionTurn["state"], string> = {done: "Turn over", stopped: "Stopped", error: "Ended with an error", unknown: "Unknown"};

const files = (count: number): string => `${count} ${count === 1 ? "file" : "files"}`;

export const workEn: typeof workTr = {
  work: "Work",
  startWork: "Start",
  startWorkOn: (cardId) => `Work on ${cardId}`,
  workPrompt: (cardId, path) => `Do the work on card ${cardId}: ${path}`,
  byAgentPrompt: (field, to) => `When your work is done, set the card's \`${field}\` field to \`${to}\`.`,
  writeCard: "Write with an agent",
  writeCardPrompt: (classPath) => [
    `Open and write a new card in the class ${classPath}.`,
    `Read ${classPath}/index.md first and follow its rules; follow the /of-card skill if it is installed.`,
    "Write the card in the project's language. Ask me if something essential is unclear.",
    "Request: ",
  ].join("\n"),
  workPlace: "Where it runs",
  inWorktree: "In a worktree (recommended)",
  inMainFolder: "In the main folder",
  mainFolderWarning: "Changes go straight into the main folder; there is no separate review or undo.",
  workBlocked: blocked,
  worktreeNew: (branch, base) => `New worktree: ${branch} ← ${base}. It starts from the last commit; uncommitted changes in the main folder do not come along.`,
  worktreeLeftBehind: "These uncommitted files will not come to the worktree:",
  worktreeOpenGit: "Open the Git page in a new tab",
  worktreeReused: (branch, base) => `Uses the open worktree: ${branch} ← ${base}.`,
  worktreeSetup: "Setup command (runs once)",
  worktreeHome: "The folder ~/.orange-factory is created for the first time.",
  worktreeSandbox: "Bash runs in a sandbox: in the main folder it can write only to the cards. gh, docker, watchman and commit signing do not work.",
  worktreeOpening: "Preparing the worktree and opening the session; the setup command can take a few minutes…",
  moveCard: (from, to) => `Move the card once the session runs: ${from} → ${to}`,
  moveStartTitle: (cardId, from, to) => `${cardId}: ${from} → ${to}`,
  moveAndStart: "Move and run",
  moveOnly: "Only move",
  moveStartWorking: "A session is working in this card's worktree: a new one can start once its turn ends or it is stopped.",
  cardNotMoved: (error) => `The session started, but the card's status could not be written: ${error}`,
  openSession: "Open the session",
  openFolder: "Open folder",
  toReview: "Send to review",
  toReviewTitle: (from, to) => `The card's status: ${from} → ${to}`,
  turnLabel: (state, count) => (state === "error" || count === null ? turn[state] : `${turn[state]} · ${files(count)}`),
  turnShort: (state, count) => (state === "error" || count === null ? turn[state] : `${turn[state]} · ${count}`),
  turnHint: "The agent is waiting for you: the turn is over, which does not mean the work is done.",
  leftOpen: "Worktree still open",
  leftOpenHint: "The worktree is still open: merge or discard it.",
  readOnlyTerminal: "This session is open in a terminal in its worktree: no message goes there from here. Once it is closed there, you can resume it in the panel.",
  readOnlyForeign: (path) => `This session ran in a worktree the panel did not open (${path}): it is read-only here.`,
  readOnlyGone: "This session's worktree is gone: it is read-only.",
  readingLimits: "Reading limits…",
};
