import type {GitActionResult} from "../../shared/git.js";
import type {GitOutput, GitRun} from "./repo.js";

/** The run settings each kind of git call uses, and how a write's outcome reaches the page. */

/** A plain read: exit 0 only, a 4 MB cap, 15 s. */
export const readRun = (args: string[]): GitRun => ({args, okCodes: [0], limit: 4 * 1024 * 1024, timeoutMs: 15_000, stdin: null, indexFile: null});

/** A local write (stage, commit, switch): 30 s. Paths are literal, never pathspec magic. */
export const writeRun = (args: string[], stdin: string | null): GitRun =>
  ({args: ["--literal-pathspecs", ...args], okCodes: [0], limit: 1024 * 1024, timeoutMs: 30_000, stdin, indexFile: null});

/** Fetch, pull, push: up to two minutes for the network. */
export const networkRun = (args: string[]): GitRun => ({...writeRun(args, null), timeoutMs: 120_000});

export const actionOutput = (result: GitOutput): GitActionResult => ({output: `${result.stdout}${result.stderr}`.trim()});
