import {createInterface} from "node:readline";
import type {PermissionDecision} from "../shared/sessions.js";

/**
 * Minimal stdio MCP server that panel sessions use as `--permission-prompt-tool
 * mcp__panel__approve`. Each permission prompt is filed with the panel, which shows it as a card;
 * the bridge polls until the user answers and returns Claude Code's allow/deny shape. Runs
 * as compiled JS beside the server (config.ts PERMISSION_BRIDGE), with Node built-ins only (type imports are erased).
 */

const PANEL_URL = process.env.PANEL_URL;
const SESSION_ID = process.env.PANEL_SESSION_ID;
const POLL_MS = 1000;
const MAX_POLLS = 86_400; // one day of waiting, then deny

if (!PANEL_URL || !SESSION_ID) {
  throw new Error("permission-bridge needs PANEL_URL and PANEL_SESSION_ID (set by the Orange Factory panel).");
}

type Rpc = {jsonrpc: "2.0"; id?: number | string; method: string; params?: Record<string, unknown>};
type Decision = PermissionDecision;

// AskUserQuestion takes its answers through the allowed call's input (as the Agent SDK documents).
const resultOf = (decision: Decision, input: Record<string, unknown>): unknown => {
  switch (decision.behavior) {
    case "allow":
      return {behavior: "allow", updatedInput: input};
    case "answer":
      return {behavior: "allow", updatedInput: {...input, answers: decision.answers}};
    case "deny":
      return decision;
  }
};

const send = (message: unknown): void => {
  process.stdout.write(`${JSON.stringify(message)}\n`);
};

const TOOL = {
  name: "approve",
  description: "Ask the Orange Factory panel user to allow or deny a tool call.",
  inputSchema: {type: "object", properties: {tool_name: {type: "string"}, input: {type: "object"}, tool_use_id: {type: "string"}},
    required: ["tool_name", "input"]},
};

const askPanel = async (toolName: string, input: unknown): Promise<Decision> => {
  const created = await fetch(`${PANEL_URL}/api/bridge/permissions`, {
    method: "POST",
    headers: {"content-type": "application/json"},
    body: JSON.stringify({sessionId: SESSION_ID, toolName, input}),
  });
  if (!created.ok) {
    throw new Error(`panel refused the permission request: ${created.status} ${await created.text()}`);
  }
  const {id} = (await created.json()) as {id: string};
  for (let poll = 0; poll < MAX_POLLS; poll += 1) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    const response = await fetch(`${PANEL_URL}/api/bridge/permissions/${id}`);
    if (response.status === 404) {
      return {behavior: "deny", message: "The Orange Factory panel restarted before this request was answered."};
    }
    const {decision} = (await response.json()) as {decision: Decision | null};
    if (decision !== null) {
      return decision;
    }
  }
  return {behavior: "deny", message: "No answer in the Orange Factory panel within a day."};
};

const handle = async (message: Rpc): Promise<void> => {
  if (message.method === "initialize") {
    send({jsonrpc: "2.0", id: message.id, result: {protocolVersion: message.params?.protocolVersion,
      capabilities: {tools: {}}, serverInfo: {name: "panel", version: "1.0.0"}}});
  } else if (message.method === "tools/list") {
    send({jsonrpc: "2.0", id: message.id, result: {tools: [TOOL]}});
  } else if (message.method === "tools/call") {
    const args = message.params?.arguments as {tool_name: string; input: Record<string, unknown>};
    // An unreachable panel denies this one call with the reason, instead of killing the bridge.
    const decision = await askPanel(args.tool_name, args.input).catch((error: unknown): Decision => {
      process.stderr.write(`permission-bridge: ${String(error)}\n`);
      return {behavior: "deny", message: `Orange Factory panel unreachable: ${String(error)}`};
    });
    send({jsonrpc: "2.0", id: message.id, result: {content: [{type: "text", text: JSON.stringify(resultOf(decision, args.input))}]}});
  } else if (message.id !== undefined) {
    send({jsonrpc: "2.0", id: message.id, result: {}});
  }
};

createInterface({input: process.stdin}).on("line", (line) => {
  handle(JSON.parse(line) as Rpc).catch((error: unknown) => {
    process.stderr.write(`permission-bridge: ${String(error)}\n`);
    process.exit(1);
  });
});
