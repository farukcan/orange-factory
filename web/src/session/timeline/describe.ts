import type {JsonValue} from "../../../../shared/sessions";
import type {Dict} from "../../i18n/tr";
import {arg, type ToolInput} from "./items";

/** A tool call's one-line head: which tool (and MCP server), what it acted on, a short detail. */

export type ToolHead = {name: string; server: string | null; title: string; meta: string};

/** `mcp__plugin_playwright_playwright__browser_click` → server "playwright", name "browser_click". */
export const splitTool = (tool: string): {server: string | null; name: string} => {
  if (!tool.startsWith("mcp__")) {
    return {server: null, name: tool};
  }
  const [, server, ...rest] = tool.split("__");
  // Plugin servers are named plugin_<plugin>_<server>: the last part is the readable one.
  return {server: server.split("_").at(-1) ?? server, name: rest.join("__")};
};

const firstLine = (text: string): string => text.split("\n").find((line) => line.trim() !== "")?.trim() ?? "";
const joined = (parts: string[]): string => parts.filter((part) => part !== "").join(" · ");
const num = (input: ToolInput, key: string): number | null => (typeof input[key] === "number" ? input[key] : null);
const list = (input: ToolInput, key: string): JsonValue[] => {
  const value = input[key];
  return Array.isArray(value) ? value : [];
};
const field = (value: JsonValue | undefined, key: string): string => {
  const inner = value !== null && typeof value === "object" && !Array.isArray(value) ? value[key] : undefined;
  return typeof inner === "string" ? inner : "";
};

// Arguments that name what an MCP or unknown tool acted on, in order of preference.
const SUBJECT_KEYS = ["url", "element", "target", "query", "text", "key", "function", "file_path", "path", "name", "title", "description"];

const subject = (input: ToolInput): string =>
  SUBJECT_KEYS.map((key) => arg(input, key)).find((value) => value !== "")
  ?? Object.values(input).find((value): value is string => typeof value === "string") ?? "";

type Words = Dict["tool"];

const lines = (text: string, words: Words): string => (text === "" ? "" : words.lines(text.split("\n").length));

const readRange = (input: ToolInput, words: Words): string => {
  const offset = num(input, "offset");
  const limit = num(input, "limit");
  return offset === null && limit === null ? arg(input, "pages") : words.range(offset ?? 1, (offset ?? 1) + (limit ?? 0));
};

const titleAndMeta = (name: string, input: ToolInput, words: Words): [string, string] => {
  const background = input.run_in_background === true ? words.background : "";
  switch (name) {
    case "Bash":
      return [arg(input, "description") || arg(input, "command"), background];
    case "Read":
      return [arg(input, "file_path"), readRange(input, words)];
    case "Write":
      return [arg(input, "file_path"), lines(arg(input, "content"), words)];
    case "Edit":
      return [arg(input, "file_path"), input.replace_all === true ? words.allOccurrences : ""];
    case "MultiEdit":
      return [arg(input, "file_path"), words.edits(list(input, "edits").length)];
    case "Grep":
      return [arg(input, "pattern"), joined([arg(input, "path"), arg(input, "glob"), arg(input, "output_mode")])];
    case "Glob":
      return [arg(input, "pattern"), arg(input, "path")];
    case "Agent":
    case "Task":
      return [arg(input, "description"), joined([arg(input, "subagent_type"), background])];
    case "Skill":
      return [arg(input, "skill"), arg(input, "args")];
    case "AskUserQuestion":
      return [field(list(input, "questions")[0], "question"), words.questions(list(input, "questions").length)];
    case "TodoWrite":
      return [words.todoList, words.todos(list(input, "todos").length)];
    default:
      return [subject(input), ""];
  }
};

export const toolHead = (tool: string, input: ToolInput, words: Words): ToolHead => {
  const {server, name} = splitTool(tool);
  const [title, meta] = titleAndMeta(name, input, words);
  return {name, server, title: firstLine(title), meta};
};
