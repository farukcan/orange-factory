import {describe, expect, it} from "vitest";
import {isHiddenPath, resolveAllowed} from "../server/files/paths";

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
  });
});
