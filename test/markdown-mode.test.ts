import {describe, expect, it} from "vitest";
import {modeFrom, modesOf} from "../web/src/files/markdown-mode";

describe("markdown modes", () => {
  it.each([".claude/agents/dev.md", ".claude/skills/x/notes.md", "sub/.claude/skills/x/SKILL.md", "~/.claude-work/agents/dev.md"])("offer no visual editor for %s", (path) => {
    expect(modesOf(path)).toEqual(["preview", "source"]);
    expect(modeFrom("visual", path, "document")).toBe("preview");
  });

  it("open on the last choice, else on the preview, a new card on the source", () => {
    expect(modeFrom("visual", "docs/a.md", "document")).toBe("visual");
    expect(modeFrom(null, "docs/agents/a.md", "document")).toBe("preview");
    expect(modeFrom("gone", "docs/a.md", "new-card")).toBe("source");
  });
});
