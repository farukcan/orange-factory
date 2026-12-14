import {mkdir, mkdtemp, readFile, rm, symlink, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";

// A fake home with two accounts, the second linking the first's agents folder; the project is beside it.
const home = process.cwd();
const fake = await mkdtemp(path.join(tmpdir(), "of-home-"));
process.env.HOME = fake;
await mkdir(path.join(fake, ".claude/agents"), {recursive: true});
await mkdir(path.join(fake, ".claude/skills/tidy"), {recursive: true});
await mkdir(path.join(fake, ".claude-two"), {recursive: true});
await mkdir(path.join(fake, "project/.claude/agents"), {recursive: true});
await writeFile(path.join(fake, ".claude-two/.claude.json"), "{}");
await symlink(path.join(fake, ".claude/agents"), path.join(fake, ".claude-two/agents"));
await writeFile(path.join(fake, ".claude/agents/helper.md"), "---\nname: helper\ndescription: Helps\n---\nbody\n");
await writeFile(path.join(fake, ".claude/skills/tidy/SKILL.md"), "---\nname: tidy\ndescription: Tidies\n---\n");
await writeFile(path.join(fake, ".claude/secret.txt"), "secret");
await writeFile(path.join(fake, ".claude/skills/README.txt"), "not a skill");
await symlink(path.join(fake, ".claude/secret.txt"), path.join(fake, ".claude/agents/evil.md"));
await writeFile(path.join(fake, "project/.claude/agents/local.md"), "---\nname: local\n---\n");
process.chdir(path.join(fake, "project"));
const {resolveAllowed, resolveNew} = await import("../server/files/paths");
const {saveFile} = await import("../server/files/save");
const {readFileView} = await import("../server/files/view");
const {listAgentSkills} = await import("../server/claude/inventory");
const {copyFromCatalog, createAgentSkill} = await import("../server/claude/create");

afterAll(async () => {
  process.chdir(home);
  await rm(fake, {recursive: true, force: true});
});

describe("user-level agents and skills", () => {
  it("opens and saves files in an account's agents and skills folders, through linked accounts too", async () => {
    expect((await resolveAllowed("~/.claude/agents/helper.md")).rel).toBe("~/.claude/agents/helper.md");
    expect((await resolveAllowed("~/.claude-two/agents/helper.md")).real).toBe(await import("node:fs/promises").then((fs) => fs.realpath(path.join(fake, ".claude/agents/helper.md"))));
    expect((await resolveNew("~/.claude/skills/tidy/notes.md")).rel).toBe("~/.claude/skills/tidy/notes.md");
    const view = await readFileView("~/.claude/skills/tidy/SKILL.md");
    const saved = await saveFile({path: view.path, text: "---\nname: tidy\n---\nnew\n", baseVersion: view.version ?? ""});
    expect("saved" in saved).toBe(true);
    expect(await readFile(path.join(fake, ".claude/skills/tidy/SKILL.md"), "utf8")).toContain("new");
  });

  it("refuses everything else under home", async () => {
    for (const requested of ["~/.claude/secret.txt", "~/.claude/agents", "~/.claude/agents/../secret.txt", "~/.claude/agents/evil.md", "~/.claude/agents/.env", "~/project/x"]) {
      await expect(resolveAllowed(requested), requested).rejects.toMatchObject({status: 403});
    }
    await expect(resolveNew("~/.claude/new.md")).rejects.toMatchObject({status: 403});
  });

  it("lists the project's and the user's, a linked folder once with both accounts", async () => {
    const list = await listAgentSkills();
    expect(list.map((item) => [item.kind, item.scope, item.name, item.path, item.accounts])).toEqual([
      ["agent", "project", "local", ".claude/agents/local.md", []],
      ["agent", "user", "helper", "~/.claude/agents/helper.md", ["~/.claude", "~/.claude-two"]],
      ["skill", "user", "tidy", "~/.claude/skills/tidy/SKILL.md", ["~/.claude"]],
    ]);
  });
});

describe("new agents and skills", () => {
  it("creates a blank agent in the project and a blank skill for the user, never over one", async () => {
    const agent = {kind: "agent" as const, place: ".claude", name: "scout", description: "Finds: things"};
    expect(await createAgentSkill(agent)).toEqual({path: ".claude/agents/scout.md"});
    expect(await readFile(path.join(fake, "project/.claude/agents/scout.md"), "utf8")).toBe('---\nname: scout\ndescription: "Finds: things"\n---\n\n');
    await expect(createAgentSkill(agent)).rejects.toMatchObject({status: 409});
    const skill = {kind: "skill" as const, place: "~/.claude", name: "fresh", description: "New"};
    expect(await createAgentSkill(skill)).toEqual({path: "~/.claude/skills/fresh/SKILL.md"});
    await expect(createAgentSkill(skill)).rejects.toMatchObject({status: 409});
    await expect(createAgentSkill({...skill, place: "~/.nope"})).rejects.toMatchObject({status: 400});
    // An account without a skills folder yet gets one.
    expect(await createAgentSkill({...skill, place: "~/.claude-two"})).toEqual({path: "~/.claude-two/skills/fresh/SKILL.md"});
  });

  it("copies from the catalog only once the project is set up", async () => {
    await expect(copyFromCatalog({kind: "agent", name: "qa"})).rejects.toMatchObject({status: 409});
    await expect(copyFromCatalog({kind: "agent", name: "nope"})).rejects.toMatchObject({status: 400});
  });
});
