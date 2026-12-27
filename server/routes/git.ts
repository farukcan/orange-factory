import {Hono, type Context} from "hono";
import {z} from "zod";
import type {BranchRequest, CommitRequest, DiffSide, DiscardRequest, PathsRequest} from "../../shared/git.js";
import {commit, discard, fetchRemote, pull, push, stage, stageAll, unstage, unstageAll} from "../git/actions.js";
import {createBranch, readBranches, switchBranch} from "../git/branches.js";
import {fileDiff} from "../git/diff.js";
import {withoutGit} from "../git/errors.js";
import {readHead} from "../git/head.js";
import {readCommit, readLog} from "../git/log.js";
import {readStatus} from "../git/status.js";
import {fail, parseBody} from "../http.js";

/** The Git page: status, diffs, history, branches, and the writes (stage, commit, push, ...). */

// The page asks for the newest N commits and grows N; 5000 records stay well under readRun's 4 MB.
const MAX_LOG_PAGE = 5000;

const pathsSchema: z.ZodType<PathsRequest> = z.object({paths: z.array(z.string().min(1)).min(1).max(5000)});
const commitSchema: z.ZodType<CommitRequest> = z.object({message: z.string().max(100_000)});
const discardSchema: z.ZodType<DiscardRequest> = z.object({path: z.string().min(1)});
const branchSchema: z.ZodType<BranchRequest> = z.object({name: z.string().min(1).max(250)});
const sideSchema: z.ZodType<DiffSide> = z.enum(["staged", "unstaged", "untracked"]);

const query = (c: Context, name: string): string => {
  const value = c.req.query(name);
  return value === undefined || value === "" ? fail(400, `query parameter "${name}" is required`) : value;
};

const count = (c: Context, name: string, max: number): number => {
  const value = Number(query(c, name));
  return Number.isInteger(value) && value >= 0 && value <= max ? value : fail(400, `"${name}" must be an integer from 0 to ${max}`);
};

const side = (c: Context): DiffSide => {
  const parsed = sideSchema.safeParse(query(c, "side"));
  return parsed.success ? parsed.data : fail(400, `side must be staged, unstaged or untracked`);
};

export const gitRoutes = new Hono()
  // Polled on every page (the sidebar badge): without git it must not fill the terminal with stack traces.
  .get("/api/git/status", async (c) => c.json(await readStatus().catch((error: unknown) =>
    (withoutGit(error) ? fail(409, (error as Error).message) : Promise.reject(error)))))
  .get("/api/git/head", async (c) => c.json(await readHead()))
  .get("/api/git/diff", async (c) => c.json(await fileDiff(query(c, "path"), side(c))))
  .get("/api/git/log", async (c) => c.json(await readLog(count(c, "skip", 1_000_000), count(c, "count", MAX_LOG_PAGE))))
  .get("/api/git/commit", async (c) => c.json(await readCommit(query(c, "sha"))))
  .get("/api/git/branches", async (c) => c.json(await readBranches()))
  .post("/api/git/stage", async (c) => c.json(await stage((await parseBody(c, pathsSchema)).paths)))
  .post("/api/git/unstage", async (c) => c.json(await unstage((await parseBody(c, pathsSchema)).paths)))
  .post("/api/git/stage-all", async (c) => c.json(await stageAll()))
  .post("/api/git/unstage-all", async (c) => c.json(await unstageAll()))
  .post("/api/git/commit", async (c) => c.json(await commit((await parseBody(c, commitSchema)).message)))
  .post("/api/git/discard", async (c) => c.json(await discard((await parseBody(c, discardSchema)).path)))
  .post("/api/git/fetch", async (c) => c.json(await fetchRemote()))
  .post("/api/git/pull", async (c) => c.json(await pull()))
  .post("/api/git/push", async (c) => c.json(await push()))
  .post("/api/git/switch", async (c) => c.json(await switchBranch((await parseBody(c, branchSchema)).name)))
  .post("/api/git/branch", async (c) => c.json(await createBranch((await parseBody(c, branchSchema)).name)));
