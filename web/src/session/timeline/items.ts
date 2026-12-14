import type {JsonValue, TimelineEvent} from "../../../../shared/sessions";

/**
 * Timeline events as display items: each tool call paired with its result, and runs of image
 * reads (Claude looking at frames) folded into one gallery.
 */

export type UserEvent = Extract<TimelineEvent, {kind: "user"}>;
export type AssistantEvent = Extract<TimelineEvent, {kind: "assistant"}>;
export type ToolEvent = Extract<TimelineEvent, {kind: "tool"}>;
export type ResultEvent = Extract<TimelineEvent, {kind: "tool_result"}>;
export type ToolInput = ToolEvent["input"];
export type Call = {tool: ToolEvent; result: ResultEvent | null};

export type Item =
  | {kind: "user"; event: UserEvent}
  | {kind: "assistant"; event: AssistantEvent}
  | {kind: "tool"; call: Call}
  | {kind: "images"; id: string; at: string; calls: Call[]};

const IMAGE_FILE = /\.(png|jpe?g|webp|gif)$/i;

/** A string argument, or "" when the call has none under that name. */
export const arg = (input: ToolInput, key: string): string => {
  const value: JsonValue | undefined = input[key];
  return typeof value === "string" ? value : "";
};

const isImageRead = (tool: ToolEvent): boolean => tool.tool === "Read" && IMAGE_FILE.test(arg(tool.input, "file_path"));

export const toItems = (events: TimelineEvent[]): Item[] => {
  const results = new Map(events.filter((event): event is ResultEvent => event.kind === "tool_result")
    .map((event) => [event.toolUseId, event]));
  return events.reduce<Item[]>((items, event) => {
    if (event.kind === "tool_result") {
      return items;
    }
    if (event.kind !== "tool") {
      return [...items, event.kind === "user" ? {kind: "user", event} : {kind: "assistant", event}];
    }
    const call: Call = {tool: event, result: results.get(event.id) ?? null};
    const last = items[items.length - 1];
    if (!isImageRead(event)) {
      return [...items, {kind: "tool", call}];
    }
    return last?.kind === "images" ? [...items.slice(0, -1), {...last, calls: [...last.calls, call]}]
      : [...items, {kind: "images", id: event.id, at: event.at, calls: [call]}];
  }, []);
};

/** Same content as last render: the rows below re-render only when their own events changed. */
export const sameItem = (a: Item, b: Item): boolean => {
  if (a.kind === "tool" && b.kind === "tool") {
    return a.call.tool === b.call.tool && a.call.result === b.call.result;
  }
  if (a.kind === "images" && b.kind === "images") {
    return a.calls.length === b.calls.length && a.calls.every((call, index) => call.result === b.calls[index].result);
  }
  return (a.kind === "user" && b.kind === "user") || (a.kind === "assistant" && b.kind === "assistant") ? a.event === b.event : false;
};
