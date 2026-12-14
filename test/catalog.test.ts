import {mkdir, mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {parse} from "yaml";
import {afterAll, describe, expect, it} from "vitest";

// ROOT is process.cwd() at import: a throwaway project, imported after the chdir.
const home = process.cwd();
const dir = await mkdtemp(path.join(tmpdir(), "of-catalog-"));
process.chdir(dir);
const {installItems, renderTemplate} = await import("../server/catalog/install");
const {agentItem, catalogNames, classItem, skillItem} = await import("../server/catalog/items");
const {loadCardIndex} = await import("../server/cards/load");

afterAll(async () => {
  process.chdir(home);
  await rm(dir, {recursive: true, force: true});
});

describe("catalog install", () => {
  it("installs every class in both languages, and they load clean", async () => {
    for (const language of ["tr", "en"] as const) {
      const names = await catalogNames(`cards/${language}`);
      expect(names).toHaveLength(11);
      const report = await installItems(names.map((name) => classItem(language, name, language)), language);
      expect(report.created).toHaveLength(11);
    }
    const index = await loadCardIndex();
    expect(index.classes.filter((cls) => cls.error !== null)).toEqual([]);
    expect(index.classes).toHaveLength(22);
  });

  it("tracks what is identical to its template, leaves its own versions untracked", async () => {
    await mkdir(path.join(dir, ".claude/agents"), {recursive: true});
    await writeFile(path.join(dir, ".claude/agents/architect.md"), await renderTemplate("agents/architect.md", "docs"));
    await writeFile(path.join(dir, ".claude/agents/qa.md"), "---\nname: qa\n---\nmine\n");
    const report = await installItems([agentItem("architect"), agentItem("qa"), agentItem("developer"), skillItem("of-card")], "docs");
    expect(report).toEqual({created: [".claude/agents/developer.md", ".claude/skills/of-card"], tracked: [".claude/agents/architect.md"], local: [".claude/agents/qa.md"]});
    expect(await readFile(path.join(dir, ".claude/agents/qa.md"), "utf8")).toBe("---\nname: qa\n---\nmine\n");
    expect(await readFile(path.join(dir, ".claude/skills/of-card/SKILL.md"), "utf8")).toContain("card new docs/<class>");
    const config = parse(await readFile(path.join(dir, ".orange-factory/config.yaml"), "utf8"));
    expect(Object.keys(config.installed)).toContain(".claude/agents/architect.md");
    expect(Object.keys(config.installed)).not.toContain(".claude/agents/qa.md");
    expect(config.installed[".claude/skills/of-card/SKILL.md"]).toMatchObject({template: "skills/of-card/SKILL.md", dir: "docs"});
    expect(config.project).toBeUndefined();
  });
});

describe("init", () => {
  const request = {
    name: "Demo", language: "en" as const, cardsDir: "work", product: "", audience: "", stack: "", agents: ["developer"],
    session: {configDir: null, model: "haiku" as const, agent: null, permissionMode: "auto" as const, effort: null},
  };

  it("refuses unknown classes and classes whose relation targets are missing, writing nothing", async () => {
    const {initProject} = await import("../server/catalog/init");
    await expect(initProject({...request, classes: ["nope"]}, "http://127.0.0.1:1")).rejects.toMatchObject({status: 400});
    await expect(initProject({...request, classes: ["jobs"]}, "http://127.0.0.1:1"))
      .rejects.toMatchObject({status: 400, message: expect.stringContaining("plans, stories")});
    expect(await readFile(path.join(dir, "work"), "utf8").catch((error: NodeJS.ErrnoException) => error.code)).toBe("ENOENT");
  });

  it("adds the CLAUDE.md block once and replaces it in place", async () => {
    const {withOrangeFactoryBlock} = await import("../server/catalog/claude-md");
    const block = "<!-- orange-factory:start -->\nv1\n<!-- orange-factory:end -->\n";
    expect(withOrangeFactoryBlock(null, block)).toBe(block);
    const added = withOrangeFactoryBlock("# Mine\n", block);
    expect(added).toBe(`# Mine\n\n${block}`);
    const replaced = withOrangeFactoryBlock(`${added}\n## After\n`, block.replace("v1", "v2"));
    expect(replaced).toBe("# Mine\n\n<!-- orange-factory:start -->\nv2\n<!-- orange-factory:end -->\n\n## After\n");
    expect(() => withOrangeFactoryBlock("<!-- orange-factory:start -->\nhalf\n", block)).toThrow(expect.objectContaining({status: 409}));
  });

  it("installs card classes only inside the project", async () => {
    const {installDecisions} = await import("../server/decisions/install");
    await expect(installDecisions("~/.claude/agents", "tr")).rejects.toMatchObject({status: 400});
  });
});

describe("template updates", () => {
  it("applies an update with a backup, or skips it keeping the local file", async () => {
    const {readConfig, writeConfig} = await import("../server/catalog/config");
    const {sha256} = await import("../server/catalog/install");
    const {applyTemplateUpdate, listTemplateUpdates, skipTemplateUpdate} = await import("../server/catalog/updates");
    await installItems([agentItem("researcher"), agentItem("designer")], "docs");
    // As if both were installed from an older template: "old" then; the designer was edited locally since.
    const config = await readConfig();
    const old = (file: string) => ({...config.installed[file], sha256: sha256("old")});
    await writeConfig({...config, installed: {...config.installed, ".claude/agents/researcher.md": old(".claude/agents/researcher.md"), ".claude/agents/designer.md": old(".claude/agents/designer.md")}});
    await writeFile(path.join(dir, ".claude/agents/researcher.md"), "old");
    await writeFile(path.join(dir, ".claude/agents/designer.md"), "mine");
    const updates = await listTemplateUpdates();
    expect(updates.map((update) => [update.path, update.changedLocally])).toEqual([[".claude/agents/researcher.md", false], [".claude/agents/designer.md", true]]);
    const [researcher, designer] = updates;
    await expect(applyTemplateUpdate({path: designer.path, localSha256: sha256("other")})).rejects.toMatchObject({status: 409});
    await applyTemplateUpdate({path: researcher.path, localSha256: researcher.localSha256});
    expect(await readFile(path.join(dir, ".claude/agents/researcher.md"), "utf8")).toBe(researcher.next);
    await skipTemplateUpdate({path: designer.path, localSha256: designer.localSha256});
    expect(await readFile(path.join(dir, ".claude/agents/designer.md"), "utf8")).toBe("mine");
    expect(await listTemplateUpdates()).toEqual([]);
    await expect(applyTemplateUpdate({path: designer.path, localSha256: designer.localSha256})).rejects.toMatchObject({status: 404});
  });
});

describe("config.yaml", () => {
  it("refuses templates outside the catalog and targets outside the project", async () => {
    const {CONFIG_FILE, readConfig} = await import("../server/catalog/config");
    const before = await readFile(CONFIG_FILE, "utf8");
    const entry = (template: string) => `installed:\n  x.md:\n    template: ${template}\n    dir: docs\n    sha256: ${"0".repeat(64)}\n`;
    await writeFile(CONFIG_FILE, entry("../../../.ssh/id_rsa"));
    await expect(readConfig()).rejects.toThrow(/not a valid Orange Factory config/);
    await writeFile(CONFIG_FILE, entry("agents/qa.md").replace("x.md", "~/.claude/agents/qa.md"));
    await expect(readConfig()).rejects.toThrow(/installed\["~\/.claude\/agents\/qa.md"\]/);
    await writeFile(CONFIG_FILE, before);
  });
});
