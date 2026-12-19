import {readFileSync} from "node:fs";
import path from "node:path";
import {refusal} from "./guard-rules.mjs";

/**
 * Claude Code PreToolUse hook (Edit, Write, NotebookEdit) of a worktree session, registered through
 * `--settings` (worktree-settings.ts): `edit-guard.mjs <main> <worktree> <card folder>...`. Prints a
 * deny for an edit guard-rules.mts refuses. Its command ends in `|| exit 2`: a guard that fails
 * blocks the edit, it never lets it through.
 */

type HookInput = {cwd: string; tool_input: {file_path?: string; notebook_path?: string}};

const [main, worktree, ...cards] = process.argv.slice(2);
const input = JSON.parse(readFileSync(0, "utf8")) as HookInput;
const target = input.tool_input.file_path ?? input.tool_input.notebook_path;
if (main === undefined || worktree === undefined || target === undefined) {
  throw new Error("edit-guard hook: needs <main> <worktree> and a tool call that names a file");
}
const reason = refusal({main, worktree, cards}, path.resolve(input.cwd, target));
if (reason !== null) {
  process.stdout.write(JSON.stringify({hookSpecificOutput: {
    hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason,
  }}));
}
