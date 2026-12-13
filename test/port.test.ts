import {createServer} from "node:net";
import {describe, expect, it} from "vitest";
import {findPort, preferredPort} from "../server/port";

describe("port", () => {
  it("is stable per project path and inside 4300-4999", () => {
    const port = preferredPort("/Users/someone/Projects/app");
    expect(preferredPort("/Users/someone/Projects/app")).toBe(port);
    expect(port).toBeGreaterThanOrEqual(4300);
    expect(port).toBeLessThan(5000);
  });

  it("moves past a busy preferred port", async () => {
    const root = "/tmp/orange-factory-port-test";
    const busy = preferredPort(root);
    const blocker = createServer();
    await new Promise<void>((resolve) => blocker.listen(busy, "127.0.0.1", resolve));
    try {
      const port = await findPort("127.0.0.1", root);
      expect(port).not.toBe(busy);
    } finally {
      blocker.close();
    }
  });
});
