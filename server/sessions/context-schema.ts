import {z} from "zod";
import type {ContextUsage} from "../../shared/context.js";

/**
 * The fields of a `get_context_usage` answer the panel shows. Unlisted fields (the `/context`
 * grid, internal auto-window notices, local file paths of skills and agents) are stripped.
 */

const int = z.number().int();
const named = z.object({name: z.string(), tokens: int});

export const contextUsageSchema: z.ZodType<ContextUsage> = z.object({
  model: z.string(),
  totalTokens: int,
  maxTokens: int,
  rawMaxTokens: int,
  percentage: z.number(),
  isAutoCompactEnabled: z.boolean(),
  autoCompactThreshold: int.optional(),
  lastCompactedAt: z.string().optional(),
  categories: z.array(z.object({id: z.string().optional(), name: z.string(), tokens: int,
    kind: z.enum(["used", "free", "buffer", "deferred"])})),
  memoryFiles: z.array(z.object({path: z.string(), type: z.string(), tokens: int})),
  agents: z.array(z.object({agentType: z.string(), source: z.string(), tokens: int})),
  skills: z.object({totalSkills: int, includedSkills: int, tokens: int,
    skillFrontmatter: z.array(z.object({name: z.string(), source: z.string(), tokens: int}))}).optional(),
  slashCommands: z.object({totalCommands: int, includedCommands: int, tokens: int}).optional(),
  mcpTools: z.array(z.object({name: z.string(), serverName: z.string(), tokens: int, isLoaded: z.boolean().optional()})),
  mcpInstructions: z.array(z.object({serverName: z.string(), tokens: int})).optional(),
  systemTools: z.array(named).optional(),
  systemPromptSections: z.array(named).optional(),
  deferredBuiltinTools: z.array(named.extend({isLoaded: z.boolean()})).optional(),
  toolSearch: z.object({enabled: z.boolean(), mode: z.string(), reason: z.string()}).optional(),
  messageBreakdown: z.object({
    toolCallTokens: int,
    toolResultTokens: int,
    attachmentTokens: int,
    assistantMessageTokens: int,
    userMessageTokens: int,
    redirectedContextTokens: int,
    unattributedTokens: int,
    toolCallsByType: z.array(z.object({name: z.string(), callTokens: int, resultTokens: int})),
    attachmentsByType: z.array(named),
  }).optional(),
  apiUsage: z.object({input_tokens: int, output_tokens: int, cache_creation_input_tokens: int, cache_read_input_tokens: int}).nullable(),
  coldResumeQuota: z.object({percentPerMillionTokens: z.number(), minPercent: z.number()}).optional(),
});
