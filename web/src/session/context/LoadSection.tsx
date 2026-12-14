import type {ContextUsage} from "../../../../shared/context";
import {tokens} from "../../format";
import {useI18n} from "../../i18n/context";
import type {Dict} from "../../i18n/tr";
import {COLOR} from "./context-categories";
import {singleRow, TokenList, type TokenRow} from "./TokenList";

/**
 * What every request carries before the conversation: memory files, skills, agents, MCP servers,
 * system tools and system prompt sections, each list in its category's colour.
 */

type Block = {title: string; summary: string | null; rows: TokenRow[]};

const lastTwo = (filePath: string): string => filePath.split("/").slice(-2).join("/");

const mcpServers = (usage: ContextUsage, t: Dict): TokenRow[] => {
  const servers = new Map<string, {tokens: number; tools: number; loaded: number}>();
  for (const tool of usage.mcpTools) {
    const sum = servers.get(tool.serverName) ?? {tokens: 0, tools: 0, loaded: 0};
    servers.set(tool.serverName, {tokens: sum.tokens + tool.tokens, tools: sum.tools + 1, loaded: sum.loaded + (tool.isLoaded === true ? 1 : 0)});
  }
  return [...servers].map(([name, sum]) => singleRow(name, name, t.ctxMcpTools(sum.tools, sum.loaded), sum.tokens, COLOR.mcp));
};

const blocks = (usage: ContextUsage, t: Dict): Block[] => [
  {title: t.ctxBlocks.memory, summary: null,
    rows: usage.memoryFiles.map((file) => singleRow(file.path, lastTwo(file.path), file.type, file.tokens, COLOR.memory))},
  {title: t.ctxBlocks.skills, summary: usage.skills === undefined ? null : t.ctxIncluded(usage.skills.includedSkills, usage.skills.totalSkills, tokens(usage.skills.tokens)),
    rows: (usage.skills?.skillFrontmatter ?? []).map((skill) => singleRow(skill.name, skill.name, skill.source, skill.tokens, COLOR.skills))},
  {title: t.ctxBlocks.mcp, summary: null, rows: mcpServers(usage, t)},
  {title: t.ctxBlocks.mcpInstructions, summary: null,
    rows: (usage.mcpInstructions ?? []).map((item) => singleRow(item.serverName, item.serverName, null, item.tokens, COLOR.mcp))},
  {title: t.ctxBlocks.agents, summary: null,
    rows: usage.agents.map((agent) => singleRow(agent.agentType, agent.agentType, agent.source, agent.tokens, COLOR.system))},
  {title: t.ctxBlocks.systemTools, summary: null,
    rows: (usage.systemTools ?? []).map((tool) => singleRow(tool.name, tool.name, null, tool.tokens, COLOR.system))},
  {title: t.ctxBlocks.deferredTools, summary: null,
    rows: (usage.deferredBuiltinTools ?? []).map((tool) => singleRow(tool.name, tool.name, tool.isLoaded ? t.ctxLoaded : t.ctxDeferred, tool.tokens, COLOR.system))},
  {title: t.ctxBlocks.promptSections, summary: null,
    rows: (usage.systemPromptSections ?? []).map((part) => singleRow(part.name, part.name, null, part.tokens, COLOR.system))},
];

const footnote = (usage: ContextUsage, t: Dict): string[] => [
  usage.slashCommands === undefined ? null
    : `Slash command: ${t.ctxIncluded(usage.slashCommands.includedCommands, usage.slashCommands.totalCommands, tokens(usage.slashCommands.tokens))}`,
  usage.toolSearch === undefined ? null
    : `Tool search: ${usage.toolSearch.enabled ? t.ctxOn : t.ctxOff} (${usage.toolSearch.mode}) · ${usage.toolSearch.reason}`,
].filter((line): line is string => line !== null);

export const LoadSection = ({usage}: {usage: ContextUsage}) => {
  const {t} = useI18n();
  return (
  <>
    <div className="ctx-cols">
      {blocks(usage, t).map((block) => (
        <div key={block.title} className="ctx-block">
          <p className="label">{block.title}{block.summary !== null && <span className="ctx-sum"> · {block.summary}</span>}</p>
          <TokenList rows={block.rows} limit={8} />
        </div>
      ))}
    </div>
    {footnote(usage, t).map((line) => <p key={line} className="muted">{line}</p>)}
  </>
  );
};
