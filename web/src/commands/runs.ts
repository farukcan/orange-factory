import {useEffect, useReducer} from "react";
import {OUTPUT_CHARS, type RecipeRunMessage, type RecipeRunStatus} from "../../../shared/recipes";

/** The panel's recipe runs, live over SSE: a page opened later gets their kept output first. */

/** `printed`: characters in all the output, of which `output` is the end. */
export type RecipeRun = RecipeRunStatus & {output: string; printed: number};
export type RecipeRuns = ReadonlyMap<string, RecipeRun>;

const NONE: RecipeRuns = new Map();

/** `null`: the stream (re)connected and tells everything again (a restarted panel knows none of the old runs). */
export const applyRun = (runs: RecipeRuns, message: RecipeRunMessage | null): RecipeRuns => {
  if (message === null) {
    return NONE;
  }
  if ("cleared" in message) {
    const left = new Map(runs);
    left.delete(message.name);
    return left;
  }
  const {offset, text, ...status} = message;
  const known = runs.get(status.name);
  // Text that does not follow on starts over: a new run, or output the server dropped before it could send it.
  const before = known?.startedAt === status.startedAt && known.printed === offset ? known.output : "";
  return new Map(runs).set(status.name, {...status, output: (before + text).slice(-OUTPUT_CHARS), printed: offset + text.length});
};

export const useRecipeRuns = (): RecipeRuns => {
  const [runs, dispatch] = useReducer(applyRun, NONE);
  useEffect(() => {
    // shortcut: a second stream beside /api/events, and a browser allows six per server; merge them if three open tabs hang.
    const source = new EventSource("/api/recipes/runs");
    source.onopen = () => dispatch(null);
    source.onmessage = (event: MessageEvent<string>) => dispatch(JSON.parse(event.data) as RecipeRunMessage);
    return () => source.close();
  }, []);
  return runs;
};
