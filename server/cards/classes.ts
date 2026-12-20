import {Ajv2020, type ValidateFunction} from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import path from "node:path";
import {parse} from "yaml";
import {z} from "zod";
import {FLOW_MOVES, ROLES, VIEWS, type CardClass, type CardSchema, type ClassSettings} from "../../shared/cards.js";
import {AGENT_NAME} from "../claude/agents.js";

/**
 * One card class from its folder's schema.yaml and index.yaml. Pure (given the texts). A broken
 * file does not drop the class: it comes back with `error`, so the panel and `validate` show it. Past 100 lines on
 * purpose: index.yaml's shape and every check of it against schema.yaml are read in one place.
 */

export type ClassSource = {path: string; schemaText: string; indexText: string | null};
export type LoadedClass = CardClass & {validate: ValidateFunction | null};

const moves = z.record(z.string(), z.string()).nullable().default(null);

const settingsSchema = z.object({
  title: z.string().min(1),
  prefix: z.string().regex(/^[A-Z][A-Z0-9]*$/, "prefix must be upper-case letters and digits, e.g. SPEC"),
  icon: z.string().min(1).nullable().default(null),
  order: z.number().nullable().default(null),
  views: z.array(z.enum(VIEWS)).min(1).default(["table"]),
  defaultView: z.enum(VIEWS).optional(),
  kanban: z.object({field: z.string().min(1)}).nullable().default(null),
  timeline: z.object({start: z.string().min(1), end: z.string().min(1).nullable().default(null)}).nullable().default(null),
  relations: z.record(z.string(), z.string().min(1)).default({}),
  role: z.enum(ROLES).nullable().default(null),
  work: z.object({field: z.string().min(1), start: moves, review: moves, send_back: moves, merge: moves, discard: moves, by_agent: moves,
    agents: z.record(z.string(), z.string().regex(AGENT_NAME)).nullable().default(null), auto: z.array(z.string()).nullable().default(null)})
    .strict().nullable().default(null),
  badge: z.object({field: z.string().min(1), values: z.array(z.string()).min(1)}).strict().nullable().default(null),
}).strict()
  .refine((s) => s.defaultView === undefined || s.views.includes(s.defaultView), "defaultView must be one of views")
  .refine((s) => !s.views.includes("kanban") || s.kanban !== null, "the kanban view needs kanban.field")
  .refine((s) => !s.views.includes("timeline") || s.timeline !== null, "the timeline view needs timeline.start");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

type Parsed = {settings: ClassSettings; warnings: string[]};

/**
 * Keys this version does not know (a newer panel wrote them) are dropped with a warning, not an error: a pinned older CLI
 * must still read the class. Every other problem stays an error.
 */
const dropUnknownKeys = (raw: unknown): {clean: unknown; warnings: string[]} => {
  const result = settingsSchema.safeParse(raw);
  const issues = result.success ? [] : result.error.issues.filter((issue) => issue.code === "unrecognized_keys");
  const clean = structuredClone(raw);
  const warnings = issues.flatMap((issue) => {
    const holder = issue.path.reduce<unknown>((node, key) => (node as Record<PropertyKey, unknown>)[key], clean) as Record<string, unknown>;
    issue.keys.forEach((key) => delete holder[key]);
    return issue.keys.map((key) => `index.yaml: unknown key "${[...issue.path, key].join(".")}" ignored (written by a newer version?)`);
  });
  return {clean, warnings};
};

/** Relation targets are written relative to the class's parent folder: `features` beside `specs`. */
const settingsOf = (classPath: string, indexText: string): Parsed => {
  const {clean, warnings} = dropUnknownKeys(parse(indexText) ?? {});
  const parsed = settingsSchema.safeParse(clean);
  if (!parsed.success) {
    throw new Error(`index.yaml: ${parsed.error.issues.map((issue) => `${issue.path.join(".") || "/"} ${issue.message}`).join("; ")}`);
  }
  const s = parsed.data;
  const parent = path.posix.dirname(classPath);
  const relations = Object.fromEntries(Object.entries(s.relations).map(([field, target]) => [field, path.posix.join(parent, target)]));
  return {settings: {...s, defaultView: s.defaultView ?? s.views[0], relations}, warnings};
};

const formSchemaOf = (schema: Record<string, unknown>): CardSchema => ({
  properties: isRecord(schema.properties) ? schema.properties as CardSchema["properties"] : {},
  required: Array.isArray(schema.required) ? schema.required.filter((key): key is string => typeof key === "string") : [],
});

const enumOf = (schema: CardSchema, key: string, field: string): unknown[] => {
  const allowed = schema.properties[field]?.enum;
  if (allowed === undefined) {
    throw new Error(`index.yaml: ${key}.field "${field}" is not an enum field of schema.yaml`);
  }
  return allowed;
};

/** A badge's values must be ones the schema allows: a typo would count no card. */
const checkBadge = ({badge}: ClassSettings, schema: CardSchema): void => {
  if (badge === null) {
    return;
  }
  const allowed = enumOf(schema, "badge", badge.field);
  const unknown = badge.values.filter((value) => !allowed.includes(value));
  if (unknown.length > 0) {
    throw new Error(`index.yaml: badge.values "${unknown.join('", "')}" not in the enum of "${badge.field}" (${allowed.join(", ")})`);
  }
};

/** Every status a `work` map names must be one the schema allows: a typo would write an invalid card later. A stage that starts by itself needs its agent. */
const checkWork = ({work}: ClassSettings, schema: CardSchema): void => {
  if (work === null) {
    return;
  }
  const allowed = enumOf(schema, "work", work.field);
  const named: [string, string[]][] = [...FLOW_MOVES.map((move): [string, string[]] => [move, Object.entries(work[move] ?? {}).flat()]),
    ["agents", Object.keys(work.agents ?? {})], ["auto", work.auto ?? []]];
  const errors = [
    ...named.flatMap(([key, values]) => values.filter((value) => !allowed.includes(value))
      .map((value) => `work.${key} "${value}" not in the enum of "${work.field}" (${allowed.join(", ")})`)),
    ...(work.auto ?? []).filter((stage) => !Object.hasOwn(work.agents ?? {}, stage)).map((stage) => `work.auto "${stage}" has no agent in work.agents`),
  ];
  if (errors.length > 0) {
    throw new Error(`index.yaml: ${errors.join("; ")}`);
  }
};

export const loadClass = (ajv: Ajv2020, source: ClassSource): LoadedClass => {
  try {
    const schema: unknown = parse(source.schemaText);
    if (!isRecord(schema)) {
      throw new Error("schema.yaml must be a JSON Schema object");
    }
    if (source.indexText === null) {
      throw new Error("index.yaml is missing (title and prefix are required)");
    }
    const {settings, warnings} = settingsOf(source.path, source.indexText);
    const form = formSchemaOf(schema);
    checkWork(settings, form);
    checkBadge(settings, form);
    return {path: source.path, settings, schema: form, error: null, warnings, validate: ajv.compile(schema)};
  } catch (error) {
    return {path: source.path, settings: null, schema: null, error: error instanceof Error ? error.message : String(error), warnings: [], validate: null};
  }
};

/** A fresh validator per index build: schemas change on disk, and ajv caches by $id. */
export const newAjv = (): Ajv2020 => {
  const ajv = new Ajv2020({allErrors: true, strict: false});
  // ajv-formats is CommonJS: imported from ESM its plugin sits on `.default` (also set at runtime).
  addFormats.default(ajv);
  return ajv;
};
