import {spawnSync} from "node:child_process";
import {mkdir, mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {parse} from "yaml";
import {afterAll, describe, expect, it} from "vitest";

// ROOT is process.cwd() at import: a throwaway project, imported after the chdir. Past 100 lines on purpose: install,
// init and update tests share that one project and build on each other's state, so they stay in one file.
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
    const {allowCardNew} = await import("../server/catalog/install");
    await (await import("../server/catalog/cli-script")).writeCliScript();
    await allowCardNew();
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

  it("renders one command in every version and pins only in the script", async () => {
    const {CLI, VERSION} = await import("../server/config");
    const {cliScript} = await import("../server/catalog/cli-script");
    expect(CLI).toBe("node .orange-factory/cli.mjs");
    expect(await cliScript()).toContain(`"orange-factory@${VERSION}"`);
    const skill = await renderTemplate("skills/of-card/SKILL.md", "docs");
    expect(skill).toContain(`${CLI} card new docs/<class>`);
    expect(skill).not.toMatch(/\{\{|github:|orange-factory@/);
  });

  it("lists only the script when only the version differs, and a template whose content changed", async () => {
    const {CLI_SCRIPT, VERSION} = await import("../server/config");
    const {sha256} = await import("../server/catalog/install");
    const {cliScript, writeCliScript} = await import("../server/catalog/cli-script");
    const {readConfig, writeConfig} = await import("../server/catalog/config");
    const {listTemplateUpdates} = await import("../server/catalog/updates");
    await writeCliScript();
    expect(await listTemplateUpdates()).toEqual([]);
    await writeFile(path.join(dir, CLI_SCRIPT), (await cliScript()).replace(VERSION, "0.0.1"));
    expect((await listTemplateUpdates()).map((update) => [update.path, update.managed])).toEqual([[CLI_SCRIPT, true]]);
    // The path every release takes: the older script is there and applying replaces it.
    const [old] = await listTemplateUpdates();
    await (await import("../server/catalog/updates")).applyTemplateUpdate({path: old.path, localSha256: old.localSha256});
    expect(await readFile(path.join(dir, CLI_SCRIPT), "utf8")).toBe(await cliScript());
    expect(await listTemplateUpdates()).toEqual([]);
    await writeFile(path.join(dir, CLI_SCRIPT), old.local ?? "");
    const config = await readConfig();
    const file = ".claude/agents/researcher.md";
    await writeConfig({...config, installed: {...config.installed, [file]: {...config.installed[file], sha256: sha256("older content")}}});
    expect((await listTemplateUpdates()).map((update) => update.path)).toEqual([CLI_SCRIPT, file]);
    await writeConfig(config);
    await writeCliScript();
  });

  it("passes the script's arguments and exit code through to the pinned npx", async () => {
    const {CLI_SCRIPT, VERSION} = await import("../server/config");
    const bin = path.join(dir, "fake-bin");
    await mkdir(bin);
    await writeFile(path.join(bin, "npx"), "#!/bin/sh\nprintf '%s|' \"$@\"\nexit 3\n", {mode: 0o755});
    const env = {...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`};
    expect(spawnSync(process.execPath, [CLI_SCRIPT, "card", "new", "a b & c"], {env, encoding: "utf8"}))
      .toMatchObject({status: 3, stdout: `-y|orange-factory@${VERSION}|card|new|a b & c|`});
  });

  it("keeps the CLAUDE.md block and the allow rule in step, applies all but what changed locally", async () => {
    const {readConfig, writeConfig} = await import("../server/catalog/config");
    const {CARD_NEW_RULE, sha256} = await import("../server/catalog/install");
    const {CLI_SCRIPT} = await import("../server/config");
    const {applyAllTemplateUpdates, applyTemplateUpdate, listTemplateUpdates, skipTemplateUpdate} = await import("../server/catalog/updates");
    const config = await readConfig();
    const old = (file: string) => ({...config.installed[file], sha256: sha256("old")});
    await writeConfig({...config, project: {name: "Demo", language: "en", cardsDir: "docs"},
      installed: {...config.installed, ".claude/agents/researcher.md": old(".claude/agents/researcher.md"), ".claude/agents/designer.md": old(".claude/agents/designer.md")}});
    await writeFile(path.join(dir, ".claude/agents/researcher.md"), "old");
    await writeFile(path.join(dir, "CLAUDE.md"), "# Mine\n\n<!-- orange-factory:start -->\nold\n<!-- orange-factory:end -->\n");
    const github = "Bash(npx -y github:farukcan/orange-factory card new:*)";
    await writeFile(path.join(dir, ".claude/settings.json"), JSON.stringify({permissions: {allow: [github, "Bash(npx -y orange-factory@0.0.1 card new:*)", "Bash(ls:*)"]}}));
    await writeFile(path.join(dir, ".claude/agents/designer.md"), "mine again");
    // Installed by a version that pinned in the command: no script yet.
    await rm(path.join(dir, CLI_SCRIPT));
    const updates = await listTemplateUpdates();
    expect(updates.map((update) => [update.path, update.changedLocally, update.managed])).toEqual([[CLI_SCRIPT, false, true], ["CLAUDE.md", false, true],
      [".claude/settings.json", false, true], [".claude/agents/researcher.md", false, false], [".claude/agents/designer.md", true, false]]);
    await expect(skipTemplateUpdate({path: "CLAUDE.md", localSha256: updates[1].localSha256})).rejects.toMatchObject({status: 400});
    // One row on its own brings the script its command needs.
    await applyTemplateUpdate({path: updates[3].path, localSha256: updates[3].localSha256});
    expect(await readFile(path.join(dir, CLI_SCRIPT), "utf8")).toBe(updates[0].next);
    await rm(path.join(dir, CLI_SCRIPT));
    expect(await applyAllTemplateUpdates()).toBe(3);
    expect(await readFile(path.join(dir, "CLAUDE.md"), "utf8")).toMatch(/^# Mine\n\n<!-- orange-factory:start -->\n## Orange Factory[\s\S]*card new docs\/<class>/);
    expect(JSON.parse(await readFile(path.join(dir, ".claude/settings.json"), "utf8")).permissions.allow).toEqual([github, "Bash(ls:*)", CARD_NEW_RULE]);
    expect((await listTemplateUpdates()).map((update) => update.path)).toEqual([".claude/agents/designer.md"]);
    await rm(path.join(dir, CLI_SCRIPT));
    await (await import("../server/claude/create")).copyFromCatalog({kind: "agent", name: "qa"});
    expect(await readFile(path.join(dir, CLI_SCRIPT), "utf8")).toContain("orange-factory@");
  });

  it("leaves an index.yaml alone when the class's own schema.yaml does not have the statuses it names", async () => {
    const {readConfig, writeConfig} = await import("../server/catalog/config");
    const {sha256} = await import("../server/catalog/install");
    const {applyAllTemplateUpdates} = await import("../server/catalog/updates");
    const [schema, index] = ["tr/jobs/schema.yaml", "tr/jobs/index.yaml"];
    const oldIndex = "title: İşler\nprefix: JOB\n";
    await writeFile(path.join(dir, schema), (await readFile(path.join(dir, schema), "utf8")).replace("review, ", ""));
    await writeFile(path.join(dir, index), oldIndex);
    const config = await readConfig();
    await writeConfig({...config, installed: {...config.installed, [index]: {...config.installed[index], sha256: sha256(oldIndex)}}});
    expect(await applyAllTemplateUpdates()).toBe(0);
    expect(await readFile(path.join(dir, index), "utf8")).toBe(oldIndex);
    expect((await loadCardIndex()).classes.find((cls) => cls.path === "tr/jobs")?.error).toBeNull();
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
