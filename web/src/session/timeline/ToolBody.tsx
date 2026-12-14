import type {ReactNode} from "react";
import type {JsonValue} from "../../../../shared/sessions";
import {Diff} from "./Diff";
import {arg, type ToolInput} from "./items";
import {KeyValues, Shell} from "./parts";
import {RichCode, RichText} from "./Rich";

/**
 * What an opened tool card shows above the result: a view made for the tool where one reads
 * better than its arguments, the plain arguments otherwise. Null when the head says it all.
 */

const objects = (input: ToolInput, key: string): {[key: string]: JsonValue}[] => {
  const value = input[key];
  return Array.isArray(value) ? value.filter((item): item is {[key: string]: JsonValue} =>
    item !== null && typeof item === "object" && !Array.isArray(item)) : [];
};
const text = (value: JsonValue | undefined): string => (typeof value === "string" ? value : "");
const extension = (file: string): string | null => (file.includes(".") ? file.split(".").at(-1) ?? null : null);

const Questions = ({input}: {input: ToolInput}) => (
  <ol className="tl-list">
    {objects(input, "questions").map((question, index) => (
      <li key={index}>
        <p>{text(question.question)}</p>
        <p className="muted">{objects(question, "options").map((option) => text(option.label)).join(" · ")}</p>
      </li>
    ))}
  </ol>
);

const Todos = ({input}: {input: ToolInput}) => (
  <ul className="tl-list tl-todos">
    {objects(input, "todos").map((todo, index) => (
      <li key={index} className={`todo-${text(todo.status)}`}>{text(todo.content)}</li>
    ))}
  </ul>
);

// Tools whose head (title + meta) already carries every argument worth reading.
const HEAD_ONLY = new Set(["Read", "Glob", "Grep", "WebSearch", "ToolSearch", "Skill", "TaskStop", "browser_navigate",
  "browser_take_screenshot", "browser_press_key", "browser_snapshot", "browser_close"]);

export const toolBody = (name: string, input: ToolInput): ReactNode | null => {
  switch (name) {
    case "Bash":
      return <Shell command={arg(input, "command")} />;
    case "Write":
      return <RichCode code={arg(input, "content")} lang={extension(arg(input, "file_path"))} />;
    case "Edit":
      return <Diff before={arg(input, "old_string")} after={arg(input, "new_string")} />;
    case "MultiEdit":
      return objects(input, "edits").map((edit, index) => <Diff key={index} before={text(edit.old_string)} after={text(edit.new_string)} />);
    case "Agent":
    case "Task":
      return <RichText text={arg(input, "prompt")} />;
    case "AskUserQuestion":
      return <Questions input={input} />;
    case "TodoWrite":
      return <Todos input={input} />;
    case "browser_evaluate":
    case "browser_run_code_unsafe":
      return <RichCode code={arg(input, "function") || arg(input, "code")} lang="javascript" />;
    default:
      return HEAD_ONLY.has(name) ? null : <KeyValues input={input} />;
  }
};
