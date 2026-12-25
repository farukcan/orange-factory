import {execFileSync} from "node:child_process";
import {existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";
import {refusal} from "../server/hooks/guard-rules.mjs";
import type {Settings} from "../server/hooks/settings";
import {worktreeSettings} from "../server/hooks/worktree-settings";

const base = realpathSync(mkdtempSync(path.join(tmpdir(), "of-guard-")));
const [main, worktree] = [path.join(base, "project"), path.join(base, "home/JOB-001")];
[main, worktree].forEach((root) => mkdirSync(path.join(root, "docs/jobs"), {recursive: true}));
writeFileSync(path.join(main, "code.ts"), "");
symlinkSync(main, path.join(worktree, "link"));
afterAll(() => rmSync(base, {recursive: true, force: true}));

const refused = (target: string): string | null => refusal({main, worktree, cards: ["docs/jobs"]}, target);

describe("edit guard", () => {
  it("lets the worktree's code and the main folder's cards through", () => {
    expect(refused(path.join(worktree, "src/new/file.ts"))).toBeNull();
    expect(refused(path.join(main, "docs/jobs/JOB-001-x.md"))).toBeNull();
  });

  it("refuses the main folder's code, however it is spelled", () => {
    const where = expect.stringContaining(path.join(worktree, "code.ts"));
    expect(refused(path.join(main, "code.ts"))).toEqual(where);
    expect(refused(path.join(main, "docs/jobs/../../code.ts"))).toEqual(where);
    expect(refused(path.join(worktree, "link/code.ts"))).toEqual(where);
    expect(refused(path.join(main, "docs/other.md"))).not.toBeNull();
  });

  it("refuses a link to nothing: a write would create the file it points at", () => {
    symlinkSync(path.join(main, "new.ts"), path.join(worktree, "dangling.ts"));
    expect(() => refused(path.join(worktree, "dangling.ts"))).toThrow("link to a file that does not exist");
  });

  // Only where the file system itself ignores case (macOS).
  it.runIf(existsSync(main.toUpperCase()))("sees through another letter case", () => {
    expect(refused(path.join(base, "PROJECT/code.ts"))).not.toBeNull();
  });

  it("refuses the stale card copies in the worktree and names the real one", () => {
    expect(refused(path.join(worktree, "docs/jobs/JOB-001-x.md"))).toContain(path.join(main, "docs/jobs/JOB-001-x.md"));
  });

  it("leaves every other place to the permission mode", () => {
    expect(refused(path.join(base, "elsewhere.txt"))).toBeNull();
    expect(refused(`${main}-2/code.ts`)).toBeNull();
  });
});

describe("the settings a worktree session gets", () => {
  it("quote folders with spaces and quotes, and block when the guard cannot run", () => {
    const odd = path.join(base, "it's a $HOME project");
    const {hooks} = worktreeSettings({main: odd, worktree: path.join(odd, "w"), cards: ["docs/my jobs"], gitDir: path.join(odd, ".git"), base: "main", project: {}});
    const command = (hooks as {PreToolUse: {hooks: {command: string}[]}[]}).PreToolUse[0].hooks[0].command;
    // The guard itself is replaced by one that prints its arguments: only the quoting is under test here.
    const script = path.join(base, "args.mjs");
    writeFileSync(script, "console.log(JSON.stringify(process.argv.slice(2)))");
    const shown = command.replace(/'[^']*edit-guard\.mjs'/, `'${script}'`);
    expect(JSON.parse(execFileSync("sh", ["-c", shown], {encoding: "utf8"}))).toEqual([odd, path.join(odd, "w"), "docs/my jobs"]);
    expect(() => execFileSync("sh", ["-c", command.replace(/'[^']*edit-guard\.mjs'/, "'/nowhere.mjs'")], {stdio: "ignore"}))
      .toThrow(expect.objectContaining({status: 2}));
  });

  it("let the attachments be read by both paths of a linked cache folder, brackets escaped", () => {
    const [odd, elsewhere] = [path.join(base, "st * ? [v2] (a)"), path.join(base, "elsewhere")];
    const allowed = (): unknown =>
      worktreeSettings({main: odd, worktree, cards: [], gitDir: path.join(odd, ".git"), base: null, project: {}}).permissions?.allow;
    const rule = `Read(/${base}/st * ? \\[v2\\] (a)/.orange-factory/cache/attachments/**)`;
    expect(allowed()).toEqual([rule]);
    rmSync(path.join(odd, ".orange-factory/cache"), {recursive: true});
    mkdirSync(elsewhere);
    symlinkSync(elsewhere, path.join(odd, ".orange-factory/cache"));
    expect(allowed()).toEqual([rule, `Read(/${elsewhere}/attachments/**)`]);
  });

  it("leave the attachments out of the folders Bash may write", () => {
    const settings = worktreeSettings({main, worktree, cards: ["docs/jobs"], gitDir: path.join(main, ".git"), base: null, project: {}});
    const {allowWrite} = (settings.sandbox as {filesystem: {allowWrite: string[]}}).filesystem;
    expect(allowWrite).toEqual([path.join(main, "docs/jobs"), "~/.npm"]);
  });

  it("pass on the project's local port and file events grants, and no other", () => {
    const network = (project: Settings): unknown =>
      (worktreeSettings({main, worktree, cards: [], gitDir: path.join(main, ".git"), base: null, project}).sandbox as {network?: unknown}).network;
    const own = {allowedDomains: ["registry.npmjs.org"]};
    expect(network({})).toEqual(own);
    for (const sandbox of [null, "on", {network: null}, {network: {allowLocalBinding: "true", allowMachLookup: "com.apple.FSEvents"}}]) {
      expect(network({sandbox})).toEqual(own);
    }
    expect(network({sandbox: {network: {allowLocalBinding: false, allowMachLookup: ["com.apple.*"], allowAllUnixSockets: true}}})).toEqual(own);
    expect(network({sandbox: {network: {allowLocalBinding: true, allowedDomains: ["*"], allowMachLookup: ["com.apple.FSEvents", "com.apple.other"]}}}))
      .toEqual({...own, allowLocalBinding: true, allowMachLookup: ["com.apple.FSEvents"]});
  });
});
