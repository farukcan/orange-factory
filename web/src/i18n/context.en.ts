import type {contextTr} from "./context.tr";

/** English strings of the context analysis modal. */

export const contextEn: typeof contextTr = {
  ctxOpen: "◆ context analysis",
  ctxTitle: "Context analysis",
  ctxSourceNote: {
    live: "Measured live from the process the panel runs. A reply in progress is not counted yet.",
    transcript: "Measured by a separate claude process opening the transcript read-only: the messages are the session's own, but the tool, MCP and skill rows come from that process's settings (MCP servers are not started). A turn in progress is not counted.",
    subagent: "Measured by a separate claude process opening the subagent's transcript as its own agent type: the total is its last reply's real usage, the messages are the subagent's own; system prompt, tool, skill and memory rows are that agent definition as this process sees it (MCP servers are not started; if the CLI no longer finds the agent type it silently falls back to the default). A turn in progress is not counted.",
  },
  ctxLive: "live",
  ctxMeasured: (at: string) => `measured ${at}`,
  ctxSections: {window: "Window", conversation: "Conversation", load: "Sent with every request", reply: "Last reply"},
  ctxKind: {used: "in window", free: "free", buffer: "compact reserve", deferred: "outside window"},
  ctxCompactOff: "autocompact off",
  ctxCompactAt: (at: string, left: string) => `autocompact at ${at} tokens · ${left} left`,
  ctxModelWindow: (size: string) => `model window ${size}`,
  ctxLastCompact: (at: string) => `last compact ${at}`,
  ctxColumns: {category: "Category", state: "State", tokens: "Tokens", window: "Window"},
  ctxNoBreakdown: "This CLI gave no message breakdown.",
  ctxEstimate: "Local estimate: its total may not match the Messages row, images are over-counted.",
  ctxByType: "By type",
  ctxByAttachment: "By attachment type",
  ctxByTool: "By tool",
  ctxCall: "call",
  ctxResult: "result",
  ctxTypes: {
    toolResults: "Tool results", toolCalls: "Tool calls", attachments: "Attachments", assistant: "Assistant messages",
    user: "User messages", redirected: "Redirected context", unattributed: "Unattributed",
  },
  ctxBlocks: {
    memory: "Memory files", skills: "Skills", mcp: "MCP servers", mcpInstructions: "MCP instructions", agents: "Agents",
    systemTools: "System tools", deferredTools: "Deferred built-in tools", promptSections: "System prompt sections",
  },
  ctxMcpTools: (tools: number, loaded: number) => `${tools} tools, ${loaded} loaded`,
  ctxIncluded: (included: number, total: number, size: string) => `${included}/${total} included · ${size}`,
  ctxLoaded: "loaded",
  ctxDeferred: "deferred",
  ctxOn: "on",
  ctxOff: "off",
  ctxNoReply: "No finished reply yet.",
  ctxReply: {cacheRead: "Cache read", cacheWrite: "Cache write", input: "New input", output: "Output", cacheHit: "Cache hit"},
  ctxColdResume: (percent: string, perMillion: number, min: number) =>
    `Resuming once the cache has expired re-sends this context: ≈ ${percent}% of the 5-hour limit (1M tokens = ${perMillion}%; Claude Code does not mention anything under ${min}%).`,
  ctxFirst: (count: number) => `first ${count}`,
  ctxAll: (count: number) => `all (${count})`,
  ctxNone: "none",
  refresh: "Refresh",
};
