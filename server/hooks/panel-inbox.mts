import {readFileSync} from "node:fs";
import {messagesForClaude, takeMessages} from "./inbox.mjs";

/**
 * Claude Code hook for PostToolUse (every tool) and Stop, registered in `.claude/settings.local.json`
 * by `hooks install` through panel-inbox.sh, which starts it only while some message is queued. Hands
 * the panel's queued messages for this session to Claude: after a tool call as added context, or at
 * the end of a turn by holding the stop, so Claude reads them and carries on. A subagent's tool
 * call is passed over: the messages are for the session's main agent. Runs with plain `node`.
 */

type HookInput = {session_id: string; hook_event_name: string; agent_id?: string};
type HookOutput =
  | {hookSpecificOutput: {hookEventName: "PostToolUse"; additionalContext: string}}
  | {decision: "block"; reason: string};

const input = JSON.parse(readFileSync(0, "utf8")) as HookInput;
const projectRoot = process.env.CLAUDE_PROJECT_DIR;
if (!projectRoot) {
  throw new Error("panel-inbox hook: CLAUDE_PROJECT_DIR is not set; run it from Claude Code hooks only.");
}
const event = input.hook_event_name;
// Checked before taking anything: a message taken by an event that cannot deliver it would be lost.
if (event !== "PostToolUse" && event !== "Stop") {
  throw new Error(`panel-inbox hook: unsupported event "${event}"; register it for PostToolUse and Stop only.`);
}

const messages = input.agent_id === undefined ? takeMessages(projectRoot, input.session_id) : [];
if (messages.length > 0) {
  const text = messagesForClaude(messages);
  const output: HookOutput = event === "Stop" ? {decision: "block", reason: text}
    : {hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: text}};
  process.stdout.write(JSON.stringify(output));
}
