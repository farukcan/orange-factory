/**
 * Context window contract of the panel: what Claude Code's `get_context_usage` control
 * request reports (the `/context` breakdown), with the CLI's own field names, and where the panel
 * got it. Optional fields are the ones an older CLI, or a session without them, leaves out.
 */

export type NamedTokens = {name: string; tokens: number};

/** `id` is stable where `name` is not; a later CLI may add ids, so an unknown one counts as absent. */
export type ContextCategory = {id?: string; name: string; tokens: number; kind: "used" | "free" | "buffer" | "deferred"};

export type ToolCallTokens = {name: string; callTokens: number; resultTokens: number};

/** Local estimates: they need not add up to the `messages` category (images are overcounted). */
export type MessageBreakdown = {
  toolCallTokens: number;
  toolResultTokens: number;
  attachmentTokens: number;
  assistantMessageTokens: number;
  userMessageTokens: number;
  redirectedContextTokens: number;
  unattributedTokens: number;
  toolCallsByType: ToolCallTokens[];
  attachmentsByType: NamedTokens[];
};

/** The last reply's own usage, as the API returned it. */
export type ApiUsage = {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
};

export type ContextUsage = {
  model: string;
  // In the window: every `used` category. `percentage` is of `maxTokens`, the window in effect
  // (`rawMaxTokens` is the model's own when an auto window lowered it).
  totalTokens: number;
  maxTokens: number;
  rawMaxTokens: number;
  percentage: number;
  isAutoCompactEnabled: boolean;
  autoCompactThreshold?: number;
  lastCompactedAt?: string;
  categories: ContextCategory[];
  memoryFiles: {path: string; type: string; tokens: number}[];
  agents: {agentType: string; source: string; tokens: number}[];
  skills?: {totalSkills: number; includedSkills: number; tokens: number; skillFrontmatter: {name: string; source: string; tokens: number}[]};
  slashCommands?: {totalCommands: number; includedCommands: number; tokens: number};
  mcpTools: {name: string; serverName: string; tokens: number; isLoaded?: boolean}[];
  mcpInstructions?: {serverName: string; tokens: number}[];
  systemTools?: NamedTokens[];
  systemPromptSections?: NamedTokens[];
  deferredBuiltinTools?: (NamedTokens & {isLoaded: boolean})[];
  toolSearch?: {enabled: boolean; mode: string; reason: string};
  messageBreakdown?: MessageBreakdown;
  apiUsage: ApiUsage | null;
  // Share of the 5-hour limit that re-sending one million tokens costs once the prompt cache expired.
  coldResumeQuota?: {percentPerMillionTokens: number; minPercent: number};
};

/**
 * `live`: asked of the panel's own running process. `transcript`: a separate `claude` resumed the
 * transcript read-only, so the tool and MCP rows are that process's, not the session's.
 * `subagent`: a subagent's transcript, resumed the same way as its own agent type.
 */
export type ContextSource = "live" | "transcript" | "subagent";

export type ContextReport = {source: ContextSource; checkedAt: string; usage: ContextUsage};
