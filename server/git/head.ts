import type {GitHead} from "../../shared/git.js";
import {repo} from "./repo.js";
import {readRun} from "./runs.js";

/** HEAD's branch and commit: two cheap reads, polled by every page for the sidebar. */

export const readHead = async (): Promise<GitHead> => {
  const [branch, oid] = await Promise.all([
    // Exits 1 with no output when HEAD is detached.
    repo.read({...readRun(["symbolic-ref", "--short", "-q", "HEAD"]), okCodes: [0, 1]}),
    repo.read(readRun(["rev-parse", "--verify", "HEAD"])),
  ]);
  const name = branch.stdout.trim();
  return {branch: name === "" ? null : name, oid: oid.stdout.trim()};
};
