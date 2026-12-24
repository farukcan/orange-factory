/**
 * Card classes and cards as the panel and the CLI see them (docs/spec.md §3). A class is a folder
 * with schema.yaml; its cards are the `PREFIX-NNN[-slug].md` files under it, outside nested classes.
 */

export const VIEWS = ["table", "kanban", "tree", "timeline"] as const;
export type ViewKind = (typeof VIEWS)[number];

/**
 * The moves the panel may make on a card's status (docs/spec.md §3.2): `field` is written only when
 * its value is a key of the event's map. A class without one is never written to.
 */
export const WORK_EVENTS = ["start", "review", "send_back", "merge", "discard"] as const;
export type WorkEvent = (typeof WORK_EVENTS)[number];

/** Every move of a class's flow: the panel's events, and `by_agent`, which a session makes itself when its work is done (SPEC-004). */
export const FLOW_MOVES = [...WORK_EVENTS, "by_agent"] as const;
export type FlowMove = (typeof FLOW_MOVES)[number];

/** `agents`: the agent a session starts as in each stage. `auto`: the stages whose agent starts by itself when a turn's end brings a card there; moved there by hand on the kanban, the panel asks (HD-014). */
export type WorkMap = {field: string; agents: Record<string, string> | null; auto: string[] | null} & Record<FlowMove, Record<string, string> | null>;

/** index.yaml, defaults filled in. `relations` targets are resolved to project-relative class paths. */
export type ClassSettings = {
  title: string;
  prefix: string;
  icon: string | null;
  order: number | null;
  views: ViewKind[];
  defaultView: ViewKind;
  kanban: {field: string} | null;
  timeline: {start: string; end: string | null} | null;
  relations: Record<string, string>;
  role: ClassRole | null;
  work: WorkMap | null;
  badge: ClassBadge | null;
};

/** The sidebar's orange counter: cards whose enum `field` holds one of `values`, e.g. `{field: status, values: [review]}`. */
export type ClassBadge = {field: string; values: string[]};

/** Classes with a role get their own UI (docs/spec.md §5): decisions, the human's queue, meetings. */
export const ROLES = ["agent-decision", "meeting-decision", "human-decision", "meeting"] as const;
export type ClassRole = (typeof ROLES)[number];

/** The part of a JSON Schema property the form reads; the full schema only validates (server side). */
export type SchemaProperty = {
  type?: string | string[];
  enum?: unknown[];
  format?: string;
  default?: unknown;
  description?: string;
  items?: SchemaProperty;
};

export type CardSchema = {properties: Record<string, SchemaProperty>; required: string[]};

/**
 * `error`: schema.yaml or index.yaml could not be used; the class stays listed so it can be fixed.
 * `warnings`: problems that do not break the class (keys a newer version wrote).
 */
export type CardClass = {path: string; settings: ClassSettings | null; schema: CardSchema | null; error: string | null; warnings: string[]};

/** `group`: folder inside the class ("" at its root). `links`: ids it points to (relations + [[ID]]). */
export type Card = {
  id: string;
  path: string;
  classPath: string;
  group: string;
  slug: string;
  title: string | null;
  data: Record<string, unknown>;
  modifiedAt: string;
  errors: string[];
  links: string[];
};

export type CardIndex = {classes: CardClass[]; cards: Card[]};

/** `fields`: values over the schema's defaults, without `title` and `created`; null leaves an optional field out. `body`: markdown under the frontmatter, "" for none. */
export type NewCardRequest = {classPath: string; title: string; fields: Record<string, unknown>; body: string};
export type CardRef = {id: string; path: string};
export type RenameCardRequest = {path: string; baseVersion: string};

/** `SPEC-012-login-flow.md` → id `SPEC-012`, slug `login-flow`. */
export const CARD_FILE = /^([A-Z][A-Z0-9]*-(\d+))(?:-(.*))?\.md$/;
export const WIKI_LINK = /\[\[([A-Z][A-Z0-9]*-\d+)\]\]/g;

/** "Giriş akışı: İlk adım" → "giris-akisi-ilk-adim": ASCII, at most 60 characters. */
export const slugify = (title: string): string => title.replace(/ı/g, "i").replace(/İ/g, "I")
  .normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 60).replace(/-+$/, "");
