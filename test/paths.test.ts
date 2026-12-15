import {rm, symlink} from "node:fs/promises";
import {tmpdir} from "node:os";
import {afterAll, beforeAll, describe, expect, it} from "vitest";
import {isHiddenPath, resolveAllowed, resolveNew} from "../server/files/paths";

// resolveAllowed works against process.cwd(): vitest runs from the repo root.
describe("resolveAllowed", () => {
  it("opens a project file", async () => {
    expect((await resolveAllowed("README.md")).rel).toBe("README.md");
  });

  it.each(["../outside.md", "/etc/passwd", ".env", ".env.local", "node_modules/hono/package.json", ".git/config", ".orange-factory/cache/history/x"])(
    "refuses %s with 403", async (requested) => {
      await expect(resolveAllowed(requested)).rejects.toMatchObject({status: 403});
    });

  it("hides secrets and the panel cache but not look-alikes", () => {
    expect(isHiddenPath("app/.ENV")).toBe(true);
    expect(isHiddenPath(".orange-factory/cache")).toBe(true);
    expect(isHiddenPath(".orange-factory/config.yaml")).toBe(false);
    expect(isHiddenPath("docs/environment.md")).toBe(false);
    for (const secret of [".npmrc", "app/.NETRC", "certs/server.pem", "tls.KEY", "a.p12", "b.pfx", "id_rsa", "ssh/id_ed25519.pub"]) {
      expect(isHiddenPath(secret)).toBe(true);
    }
    for (const lookAlike of ["keys.md", "docs/key.ts", "id_rsa.md", "npmrc.md", "my.pem.md"]) {
      expect(isHiddenPath(lookAlike)).toBe(false);
    }
  });
});

describe("resolveNew", () => {
  // Folder links made in the repo root for the test, removed afterwards.
  const LINKS: [string, string][] = [["of-test-outdir", tmpdir()], ["of-test-hiddendir", "node_modules"]];

  beforeAll(async () => {
    await Promise.all(LINKS.map(([link, target]) => symlink(target, link)));
  });

  afterAll(async () => {
    await Promise.all(LINKS.map(([link]) => rm(link, {force: true})));
  });

  it("allows a new file in an existing project folder", async () => {
    expect((await resolveNew("docs/of-test-new.md")).rel).toBe("docs/of-test-new.md");
  });

  it.each(["../x.md", ".env", ".git/x", "node_modules/x/y.md", ".orange-factory/cache/x", "of-test-outdir/x.md", "of-test-hiddendir/x.md"])(
    "refuses %s with 403", async (requested) => {
      await expect(resolveNew(requested)).rejects.toMatchObject({status: 403});
    });

  it("refuses a missing folder with 404", async () => {
    await expect(resolveNew("no-such-folder/x.md")).rejects.toMatchObject({status: 404});
  });
});
