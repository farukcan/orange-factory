import {cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";
import {addStage, flowOf, moveStage, removeStage, setAgent, setAuto, setInitial, setMove, type Flow} from "../shared/flow";

// ROOT is process.cwd() at import: a throwaway project with the package's Turkish class templates, imported after the chdir.
// Past 100 lines on purpose: the cases share that project.
const templates = path.resolve("templates/cards/tr");
const before = process.cwd();
const root = realpathSync(mkdtempSync(path.join(tmpdir(), "of-flow-")));
process.chdir(root);
const {loadCardIndex} = await import("../server/cards/load");
const {saveFlow} = await import("../server/cards/flow");

afterAll(() => {
  process.chdir(before);
  rmSync(root, {recursive: true, force: true});
});

const classes = readdirSync(templates);
for (const name of classes) {
  cpSync(path.join(templates, name), path.join(root, "docs", name), {recursive: true});
}

const flowOfClass = async (classPath: string): Promise<Flow | null> => {
  const cls = (await loadCardIndex()).classes.find((item) => item.path === classPath);
  return cls === undefined ? null : flowOf(cls);
};

const filesOf = (classPath: string): string[] => ["schema.yaml", "index.yaml"].map((file) => readFileSync(`${classPath}/${file}`, "utf8"));

describe("flow edits", () => {
  const flow: Flow = {field: "status", stages: ["todo", "doing", "review"], initial: "todo", work: {
    field: "status", start: {todo: "doing"}, review: {doing: "review"}, send_back: {review: "doing"}, merge: null, discard: null,
    by_agent: {doing: "review"}, agents: {doing: "developer", review: "qa"}, auto: ["review"],
  }};

  it("takes every move, agent and auto mark of a removed stage along", () => {
    expect(removeStage(flow, "review")).toEqual({...flow, stages: ["todo", "doing"], work: {
      ...flow.work, review: null, send_back: null, by_agent: null, agents: {doing: "developer"}, auto: null,
    }});
    expect(removeStage(flow, "todo").initial).toBeNull();
  });

  it("adds, orders and sets without touching the rest", () => {
    expect(addStage(flow, "doing")).toBe(flow);
    expect(moveStage(flow, "todo", -1)).toBe(flow);
    expect(moveStage(flow, "todo", 1).stages).toEqual(["doing", "todo", "review"]);
    expect(setMove(flow, "start", "todo", null).work.start).toBeNull();
    expect(setAgent(flow, "review", null).work).toMatchObject({agents: {doing: "developer"}, auto: null});
    expect(setAuto(flow, "doing", true).work.auto).toEqual(["review", "doing"]);
    expect(setInitial(flow, null).initial).toBeNull();
  });
});

describe("saving a flow", () => {
  it("lists only classes without a role and leaves a flow saved unchanged byte for byte", async () => {
    const editable = [];
    for (const name of classes) {
      const flow = await flowOfClass(`docs/${name}`);
      if (flow !== null) {
        const files = filesOf(`docs/${name}`);
        await saveFlow({classPath: `docs/${name}`, base: flow, flow});
        expect(filesOf(`docs/${name}`)).toEqual(files);
        editable.push(name);
      }
    }
    expect(editable.sort()).toEqual(["features", "ideas", "jobs", "plans", "specs", "stories"]);
  });

  it("writes stages, agents and auto into the two files and keeps their comments and other fields", async () => {
    const base = (await flowOfClass("docs/jobs"))!;
    const flow = setAuto(setAgent(setMove(addStage(base, "qa"), "by_agent", "doing", "qa"), "qa", "qa"), "qa", true);
    await saveFlow({classPath: "docs/jobs", base, flow});
    expect(await flowOfClass("docs/jobs")).toEqual(flow);
    const [schema, index] = filesOf("docs/jobs");
    expect(schema).toContain("# Frontmatter of a jobs card");
    expect(schema).toContain("status: {enum: [todo, doing, blocked, review, done, qa], default: todo}");
    expect(index).toContain("# Moves the panel makes");
    expect(index).toContain("relations: {plan: plans, story: stories}");
    expect(index).toMatch(/discard: \{doing: todo, review: todo\}\n {2}by_agent: \{doing: qa\}\n {2}agents: \{qa: qa\}\n {2}auto: \[qa\]\n$/);
  });

  it("refuses a stale page, a stage that still has cards and a flow that breaks the class", async () => {
    const base = (await flowOfClass("docs/stories"))!;
    const files = filesOf("docs/stories");
    const stale = {...base, initial: null};
    await expect(saveFlow({classPath: "docs/stories", base: stale, flow: stale})).rejects.toMatchObject({status: 409});
    writeFileSync("docs/stories/STORY-001-x.md", `---\ntitle: x\nstatus: ${base.stages[0]}\n---\n`);
    await expect(saveFlow({classPath: "docs/stories", base, flow: removeStage(base, base.stages[0])}))
      .rejects.toThrow("STORY-001");
    const noAgent = {...base, work: {...base.work, auto: [base.stages[1]]}};
    await expect(saveFlow({classPath: "docs/stories", base, flow: noAgent})).rejects.toMatchObject({status: 400});
    await expect(saveFlow({classPath: "templates", base, flow: base})).rejects.toMatchObject({status: 404});
    expect(filesOf("docs/stories")).toEqual(files);
  });

  it("drops a removed stage from the badge, and the badge with its last value", async () => {
    const base = (await flowOfClass("docs/specs"))!;
    await saveFlow({classPath: "docs/specs", base, flow: removeStage(base, "review")});
    expect(filesOf("docs/specs")[1]).not.toContain("badge");
    expect(readFileSync("docs/specs/index.yaml", "utf8")).toContain("relations: {feature: features}");
  });

  it("leaves a hand-formatted file alone when its values stay, and takes an empty work map as none", async () => {
    mkdirSync("docs/hand");
    const schema = "type: object\r\nproperties:\r\n  title: { type: string }\r\n  status:\r\n    enum:\r\n    - todo\r\n    - done\r\n";
    writeFileSync("docs/hand/schema.yaml", schema);
    writeFileSync("docs/hand/index.yaml", "title: Hand\nprefix: HAND\nkanban: {field: status}\nwork:\n");
    const base = (await flowOfClass("docs/hand"))!;
    await saveFlow({classPath: "docs/hand", base, flow: setAgent(base, "todo", "developer")});
    expect(filesOf("docs/hand")).toEqual([schema, "title: Hand\nprefix: HAND\nkanban: {field: status}\nwork:\n  field: status\n  agents: {todo: developer}\n"]);
  });
});
