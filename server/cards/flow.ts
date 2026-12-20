import {isDeepStrictEqual} from "node:util";
import {isCollection, isMap, parse, parseDocument, type Document} from "yaml";
import type {WorkMap} from "../../shared/cards.js";
import {flowOf, type Flow, type SaveFlowRequest} from "../../shared/flow.js";
import {readFileView} from "../files/view.js";
import {fail} from "../http.js";
import {loadClass, newAjv} from "./classes.js";
import {loadCardIndex} from "./load.js";
import {rewriteCard} from "./rewrite.js";

/**
 * Saving a class's flow from the flow page (SPEC-004): the field's enum and default in schema.yaml, the `work` map in
 * index.yaml (and its `badge`, which loses a stage that goes). Only the keys that changed are set, so comments and other fields stay, and a file whose values do not
 * change is not written at all.
 * shortcut: a file that does change is written in the yaml library's style (LF, `{a: b}`, its indentation); keep each
 * node's own style if projects with hand-formatted YAML mind the noise in their diffs.
 * Past 100 lines on purpose: every edit one save makes to the two files is read in one place.
 */

const YAML_OUT = {lineWidth: 0, flowCollectionPadding: false} as const;

const plain = (value: unknown): unknown => (isCollection(value) ? value.toJSON() : value);

/** The edited document as text, or `text` itself when no value changed: the library's own style must not rewrite a file. */
const written = (text: string, doc: Document): string => (isDeepStrictEqual(doc.toJS(), parse(text)) ? text : doc.toString(YAML_OUT));

export const withStages = (schemaText: string, flow: Flow): string => {
  const doc = parseDocument(schemaText);
  const at = ["properties", flow.field];
  if (!isDeepStrictEqual(plain(doc.getIn([...at, "enum"])), flow.stages)) {
    doc.setIn([...at, "enum"], doc.createNode(flow.stages, {flow: true}));
  }
  if (flow.initial === null) {
    doc.deleteIn([...at, "default"]);
  } else {
    doc.setIn([...at, "default"], flow.initial);
  }
  return written(schemaText, doc);
};

/** A class without `work` (or with an empty one) gets one only when there is a move, agent or `auto` to write. */
export const withWork = (indexText: string, work: WorkMap): string => {
  const doc = parseDocument(indexText);
  const entries = Object.entries(work);
  const present = isMap(doc.get("work"));
  if (!present && entries.every(([key, value]) => key === "field" || value === null)) {
    return indexText;
  }
  if (!present) {
    doc.set("work", doc.createNode({field: work.field}));
  }
  for (const [key, value] of entries) {
    if (value === null) {
      doc.deleteIn(["work", key]);
    } else if (!isDeepStrictEqual(plain(doc.getIn(["work", key])), value)) {
      doc.setIn(["work", key], doc.createNode(value, {flow: true}));
    }
  }
  return written(indexText, doc);
};

/** A stage that goes leaves the badge counting it (index.yaml `badge`); a badge left with no value goes too. */
export const withBadge = (indexText: string, field: string, stages: string[]): string => {
  const doc = parseDocument(indexText);
  const values = plain(doc.getIn(["badge", "values"]));
  if (doc.getIn(["badge", "field"]) !== field || !Array.isArray(values)) {
    return indexText;
  }
  const kept = values.filter((value) => stages.includes(value));
  if (kept.length === 0) {
    doc.delete("badge");
  } else {
    doc.setIn(["badge", "values"], doc.createNode(kept, {flow: true}));
  }
  return written(indexText, doc);
};

const textOf = async (rel: string): Promise<string> => (await readFileView(rel)).text ?? fail(400, `${rel} is not a text file`);

/**
 * Writes `flow` if the class still has `base` (else 409) and no card sits in a stage it drops (409). The new pair is
 * loaded as a class before anything is written: a flow that would break the class is a 400.
 * shortcut: two files, two guarded writes; a write to index.yaml between them leaves schema.yaml saved alone (409 on
 * the second). Write both under one lock if that race shows up.
 */
export const saveFlow = async ({classPath, base, flow}: SaveFlowRequest): Promise<void> => {
  const {classes, cards} = await loadCardIndex();
  if (!classes.some((cls) => cls.path === classPath)) {
    return fail(404, `${classPath} is not a card class`);
  }
  const [schemaRel, indexRel] = [`${classPath}/schema.yaml`, `${classPath}/index.yaml`];
  const [schemaText, indexText] = await Promise.all([textOf(schemaRel), textOf(indexRel)]);
  const ajv = newAjv();
  const current = flowOf(loadClass(ajv, {path: classPath, schemaText, indexText}));
  if (current === null || !isDeepStrictEqual(current, base)) {
    return fail(409, `${classPath} changed on disk since the flow page loaded it: reload the page`);
  }
  if (flow.field !== base.field || flow.work.field !== base.field) {
    return fail(400, `${classPath}: the flow page does not change the field (${base.field})`);
  }
  const gone = base.stages.filter((stage) => !flow.stages.includes(stage));
  const stranded = cards.filter((card) => card.classPath === classPath && gone.some((stage) => card.data[flow.field] === stage));
  if (stranded.length > 0) {
    return fail(409, `${classPath}: move these cards out of the stages being removed first: ${stranded.map((card) => card.id).join(", ")}`);
  }
  const next = {schemaText: withStages(schemaText, flow), indexText: withBadge(withWork(indexText, flow.work), flow.field, flow.stages)};
  const checked = loadClass(ajv, {path: classPath, ...next});
  if (checked.error !== null) {
    return fail(400, `${classPath}: the flow would break the class: ${checked.error}`);
  }
  const unchanged = (read: string, written: string): ((text: string) => string) => (text: string): string =>
    (text === read ? written : fail(409, `${classPath} changed on disk while the flow was being saved: reload the page`));
  await rewriteCard(schemaRel, unchanged(schemaText, next.schemaText));
  await rewriteCard(indexRel, unchanged(indexText, next.indexText));
};
