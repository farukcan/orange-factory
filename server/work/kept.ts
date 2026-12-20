import type {Closing} from "../../shared/closing.js";
import {repo} from "../git/repo.js";
import {readRun, writeRun} from "../git/runs.js";

/**
 * The hidden refs that keep a branch readable after the panel deleted it (MD-013):
 * refs/orange-factory/merged/<CARD> and …/discarded/<CARD>. They are never deleted, and git neither
 * shows them as branches nor pushes them.
 */

const KEPT = "refs/orange-factory/";
const GROUP: Record<Closing, string> = {merge: "merged", discard: "discarded"};

type Ref = {name: string; sha: string};

const refs = async (args: string[]): Promise<Ref[]> =>
  (await repo.read(readRun(["for-each-ref", "--format=%(refname) %(objectname)", ...args]))).stdout.split("\n").filter((line) => line !== "")
    .map((line) => ({name: line.slice(0, line.lastIndexOf(" ")), sha: line.slice(line.lastIndexOf(" ") + 1)}));

/** The commit a branch points at, or null when there is no such branch. */
export const branchTip = async (branch: string): Promise<string | null> =>
  (await refs([`refs/heads/${branch}`])).find((ref) => ref.name === `refs/heads/${branch}`)?.sha ?? null;

export const branchExists = async (branch: string): Promise<boolean> => await branchTip(branch) !== null;

/** Whether everything in `commit`'s history is in `holder`'s too. */
export const contains = async (holder: string, commit: string): Promise<boolean> =>
  (await repo.read(readRun(["rev-list", "-n", "1", commit, "--not", holder]))).stdout === "";

/**
 * Where `tip` is kept: the ref of an earlier step of the same work (its commit is in `tip`'s history), else a
 * new one. A second, unrelated copy of a card gets a number, so it never takes the first one's place.
 */
const placeFor = async (action: Closing, cardId: string, tip: string): Promise<{name: string; held: string | null}> => {
  const first = `${KEPT}${GROUP[action]}/${cardId}`;
  const known = await refs([first, `${first}-*`]);
  for (const {name, sha} of known) {
    if (await contains(tip, sha)) {
      return {name, held: sha};
    }
  }
  const names = [first, ...known.map((_, i) => `${first}-${i + 2}`)];
  return {name: names.find((name) => !known.some((ref) => ref.name === name)) as string, held: null};
};

export const keptRef = async (action: Closing, cardId: string, tip: string): Promise<string> => (await placeFor(action, cardId, tip)).name;

export const keep = async (action: Closing, cardId: string, tip: string): Promise<string> => {
  const {name, held} = await placeFor(action, cardId, tip);
  if (held !== tip) {
    // The last argument is what the ref must hold now; empty: it must not exist.
    await repo.write(writeRun(["update-ref", name, tip, held ?? ""], null));
  }
  return name;
};

/** Whether `action` keeps `tip` under one of its refs. */
export const isKept = async (action: Closing, tip: string): Promise<boolean> => (await refs(["--points-at", tip, `${KEPT}${GROUP[action]}/`])).length > 0;
