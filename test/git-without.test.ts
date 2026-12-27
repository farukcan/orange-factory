import {expect, it, vi} from "vitest";
import {createApp} from "../server/app.js";
import {GitCommandError, withoutGit} from "../server/git/errors.js";
import {readStatus} from "../server/git/status.js";

vi.mock("../server/git/status.js", () => ({readStatus: vi.fn()}));

const PORT = 4321;
const noRepo = new GitCommandError(["status"], 128, "fatal: not a git repository", "exited with 128");
const dubious = new GitCommandError(["status"], 128, "fatal: detected dubious ownership", "exited with 128");

/** A missing git is expected (the status badge gets 409, JOB-163); any other git failure is not. */
it("tells a folder without git from a failing git", () => {
  expect(withoutGit(noRepo)).toBe(true);
  expect(withoutGit(new GitCommandError(["status"], null, "", "could not start (spawn git ENOENT)"))).toBe(true);
  expect(withoutGit(dubious)).toBe(false);
  expect(withoutGit(new Error("not a git repository"))).toBe(false);
});

it("answers the polled status with 409 and no log without git, and logs any other failure", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const status = async (error: Error): Promise<number> => {
    vi.mocked(readStatus).mockRejectedValueOnce(error);
    return (await createApp(PORT).request("/api/git/status", {headers: {host: `127.0.0.1:${PORT}`}})).status;
  };
  expect(await status(noRepo)).toBe(409);
  expect(log).not.toHaveBeenCalled();
  expect(await status(dubious)).toBe(500);
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
});
