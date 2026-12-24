import {execFileSync} from "node:child_process";
import {mkdir, mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterEach, beforeEach, describe, expect, it} from "vitest";
import {parseDump, readRecipes} from "../server/just";

const hasJust = ((): boolean => {
  try {
    execFileSync("just", ["--version"], {stdio: "ignore"});
    return true;
  } catch {
    return false;
  }
})();

// fixtures/just-dump.json is `just` 1.59's own dump of fixtures/just/justfile.
const FIXTURE = path.join(import.meta.dirname, "fixtures/just");
const RECIPES = [
  {name: "build", doc: "Build the project", groups: ["ci", "dev"], parameters: [], confirm: false},
  {name: "deploy", doc: null, groups: [], parameters: [
    {name: "env", kind: "singular"}, {name: "region", kind: "singular"}, {name: "flags", kind: "star"}], confirm: false},
  {name: "lint", doc: null, groups: [], parameters: [{name: "files", kind: "plus"}], confirm: false},
];

describe("parseDump", () => {
  it("lists recipes with their doc, groups and parameters; private and module recipes stay out", async () => {
    expect(parseDump(await readFile(path.join(import.meta.dirname, "fixtures/just-dump.json"), "utf8"))).toEqual(RECIPES);
  });

  it("refuses a dump of another shape", () => {
    expect(() => parseDump("{}")).toThrow(/recipes/);
  });
});

describe("readRecipes", () => {
  let root = "";
  let project = "";
  const PATH = process.env.PATH;
  beforeEach(async () => {
    root = await mkdtemp(path.join(tmpdir(), "of-just-"));
    project = path.join(root, "project");
    await mkdir(project);
  });
  afterEach(async () => {
    process.env.PATH = PATH;
    await rm(root, {recursive: true, force: true});
  });

  it("does not see a parent folder's justfile", async () => {
    await writeFile(path.join(root, "justfile"), "parent:\n    echo\n");
    expect(await readRecipes(project)).toEqual({state: "no_justfile"});
  });

  it("says when just is not installed", async () => {
    await writeFile(path.join(project, "justfile"), "a:\n    echo\n");
    process.env.PATH = project;
    expect(await readRecipes(project)).toEqual({state: "no_just"});
  });

  it("refuses two justfiles, as just does", async () => {
    await writeFile(path.join(project, "justfile"), "a:\n    echo\n");
    await writeFile(path.join(project, ".justfile"), "b:\n    echo\n");
    expect(await readRecipes(project)).toMatchObject({state: "broken", error: expect.stringContaining("multiple candidate")});
  });

  it.skipIf(!hasJust)("reads a real justfile without running its backticks", async () => {
    expect(await readRecipes(FIXTURE)).toEqual({state: "listed", recipes: RECIPES});
    await writeFile(path.join(project, "Justfile"), "x := `touch ran`\na:\n    echo {{x}}\n");
    expect(await readRecipes(project)).toMatchObject({state: "listed", recipes: [{name: "a"}]});
    await expect(readFile(path.join(project, "ran"))).rejects.toThrow(/ENOENT/);
  });

  it.skipIf(!hasJust)("lists nothing, without an error, for an empty justfile and one with only private recipes", async () => {
    for (const text of ["", "_a:\n    echo\n"]) {
      await writeFile(path.join(project, "justfile"), text);
      expect(await readRecipes(project)).toEqual({state: "listed", recipes: []});
    }
  });

  it.skipIf(!hasJust)("gives just's own message for a broken justfile", async () => {
    await writeFile(path.join(project, "justfile"), "a: missing\n    echo\n");
    expect(await readRecipes(project)).toMatchObject({state: "broken", error: expect.stringContaining("missing")});
  });
});
