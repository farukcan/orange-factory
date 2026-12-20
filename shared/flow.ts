import {FLOW_MOVES, type CardClass, type FlowMove, type WorkMap} from "./cards.js";

/**
 * A class's flow as the flow page edits it (SPEC-004): its stages (the field's enum, in order), where a new card
 * starts (the field's default) and the `work` map. Nothing new is stored: the page writes schema.yaml and index.yaml.
 * The edits are pure; a stage that goes takes every move, agent and `auto` mark naming it along. The initial stage cannot go:
 * without a default a required field would make `card new` open an invalid card.
 */

export type Flow = {field: string; stages: string[]; initial: string | null; work: WorkMap};

/** `base`: the flow the page started from; the save is refused when the class no longer has it. */
export type SaveFlowRequest = {classPath: string; base: Flow; flow: Flow};

const noWork = (field: string): WorkMap =>
  ({field, start: null, review: null, send_back: null, merge: null, discard: null, by_agent: null, agents: null, auto: null});

/** The flow of a class the page may edit, or null: broken, with a role (the panel knows its statuses), or no enum of strings to move along. */
export const flowOf = (cls: CardClass): Flow | null => {
  const {settings, schema} = cls;
  const field = settings?.work?.field ?? settings?.kanban?.field;
  const property = field === undefined ? undefined : schema?.properties[field];
  const stages = property?.enum;
  if (settings === null || settings.role !== null || field === undefined || stages === undefined || !stages.every((stage): stage is string => typeof stage === "string")) {
    return null;
  }
  return {field, stages, initial: typeof property?.default === "string" ? property.default : null, work: settings.work ?? noWork(field)};
};

/** An empty map is no map: the page and the file then agree that there is none. */
const orNull = <T extends object>(value: T): T | null => (Object.keys(value).length === 0 ? null : value);

const withoutKey = (map: Record<string, string> | null, key: string): Record<string, string> | null =>
  (map === null ? null : orNull(Object.fromEntries(Object.entries(map).filter(([from]) => from !== key))));

export const addStage = (flow: Flow, stage: string): Flow =>
  (stage === "" || flow.stages.includes(stage) ? flow : {...flow, stages: [...flow.stages, stage]});

export const removeStage = (flow: Flow, stage: string): Flow => {
  if (flow.initial === stage) {
    return flow;
  }
  const moves = Object.fromEntries(FLOW_MOVES.map((move) => [move, flow.work[move] === null ? null
    : orNull(Object.fromEntries(Object.entries(flow.work[move]).filter(([from, to]) => from !== stage && to !== stage)))]));
  const auto = (flow.work.auto ?? []).filter((name) => name !== stage);
  return {
    ...flow, stages: flow.stages.filter((name) => name !== stage),
    work: {...flow.work, ...moves, agents: withoutKey(flow.work.agents, stage), auto: auto.length === 0 ? null : auto},
  };
};

/** Swaps the stage with its neighbour (`step` -1 or 1); at either end nothing moves. */
export const moveStage = (flow: Flow, stage: string, step: number): Flow => {
  const from = flow.stages.indexOf(stage);
  const to = from + step;
  if (from < 0 || to < 0 || to >= flow.stages.length) {
    return flow;
  }
  const stages = [...flow.stages];
  [stages[from], stages[to]] = [stages[to], stages[from]];
  return {...flow, stages};
};

/** `to` null: the stage has no such move. */
export const setMove = (flow: Flow, move: FlowMove, from: string, to: string | null): Flow => {
  const rest = withoutKey(flow.work[move], from);
  return {...flow, work: {...flow.work, [move]: to === null ? rest : {...rest, [from]: to}}};
};

/** No agent takes the stage's `auto` mark too: nothing could start there. */
export const setAgent = (flow: Flow, stage: string, agent: string | null): Flow => {
  const agents = withoutKey(flow.work.agents, stage);
  return agent === null ? setAuto({...flow, work: {...flow.work, agents}}, stage, false)
    : {...flow, work: {...flow.work, agents: {...agents, [stage]: agent}}};
};

export const setAuto = (flow: Flow, stage: string, on: boolean): Flow => {
  const auto = [...(flow.work.auto ?? []).filter((name) => name !== stage), ...(on ? [stage] : [])];
  return {...flow, work: {...flow.work, auto: auto.length === 0 ? null : auto}};
};

export const setInitial = (flow: Flow, stage: string | null): Flow => ({...flow, initial: stage});
