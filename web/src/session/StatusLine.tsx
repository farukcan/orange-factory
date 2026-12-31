import type {ReactNode} from "react";
import type {AccountUsage, SessionStatus} from "../../../shared/sessions";
import {usePolled} from "../api";
import {limitLevel, percent, tokens, type LimitLevel} from "../format";
import {useI18n} from "../i18n/context";
import type {Dict} from "../i18n/tr";
import {BackgroundList} from "./BackgroundList";
import {ContextButton} from "./context/ContextButton";
import {hoursUntil, minutesUntil, MODE_LABEL, modelLabel} from "./status-format";
import {SubagentList} from "./SubagentList";
import "../styles/statusline.css";

/**
 * The terminal's status line under the message box, drawn in the panel's own style: ruled cells for
 * folder, branch, model, context in use and the account's plan limits, then the permission mode,
 * then the session's subagents and what it runs in the background. A subagent row opens its timeline
 * in place of the session's (model and context cells follow it; the main session row goes back); the
 * context button opens the breakdown. Past 100 lines on purpose: every cell of the line is in one place.
 */

const USAGE_POLL_MS = 60_000;

type Props = {
  sessionId: string;
  configDir: string | null;
  status: SessionStatus | null;
  selected: string | null;
  onSelect: (agentId: string | null) => void;
};

/** "~/a/b/c/d" → "…/c/d", as the terminal shortens a deep folder. */
const shortDir = (dir: string): string => {
  const parts = dir.split("/");
  return parts.length <= 3 ? dir : `…/${parts.slice(-2).join("/")}`;
};

// The fill of a limit's percentage block: green and yellow carry --on-bright, orange --on-accent.
const LEVEL_CLASS: Record<LimitLevel, string> = {ok: "sl-pct sl-pct-ok", warn: "sl-pct sl-pct-warn", high: "sl-pct sl-pct-high"};

const limitCell = (key: string, label: string, used: number, reset: string | null, locale: string): ReactNode => (
  <span key={key} className="sl-cell">
    <span className="sl-glyph">{label}</span>
    <span className={LEVEL_CLASS[limitLevel(used)]}>{percent(used, 0, locale)}</span>
    {reset !== null && <span className="sl-glyph">↺{reset}</span>}
  </span>
);

const limitCells = (usage: AccountUsage | undefined, t: Dict): ReactNode[] => {
  if (usage?.status === "error") {
    return [<span key="limits" className="sl-cell sl-glyph" title={usage.error}>{t.limitsUnreadable}</span>];
  }
  if (usage?.status !== "limits") {
    return [];
  }
  const {fiveHour, sevenDay} = usage;
  return [
    fiveHour !== null && limitCell("5h", "5h", fiveHour.percent, fiveHour.resetsAt === null ? null : minutesUntil(fiveHour.resetsAt), t.locale),
    sevenDay !== null && limitCell("7d", "7d", sevenDay.percent, sevenDay.resetsAt === null ? null : hoursUntil(sevenDay.resetsAt), t.locale),
  ];
};

// The last reply's model and context in use: the session's, or a subagent's.
type ReplyCells = Pick<SessionStatus, "model" | "contextTokens">;

const placeCells = (status: SessionStatus): ReactNode[] => [
  status.cwd !== null && <span key="cwd" className="sl-cell sl-dir">{shortDir(status.cwd)}</span>,
  status.gitBranch !== null && <span key="branch" className="sl-cell"><span className="sl-glyph">⎇</span>{status.gitBranch}</span>,
];

const replyCells = (reply: ReplyCells): ReactNode[] => [
  reply.model !== null && <span key="model" className="sl-cell"><span className="sl-glyph">✦</span>{modelLabel(reply.model)}</span>,
  reply.contextTokens !== null && <span key="ctx" className="sl-cell"><span className="sl-glyph">◆ ctx</span>{tokens(reply.contextTokens)}</span>,
];

export const StatusLine = ({sessionId, configDir, status, selected, onSelect}: Props) => {
  const {t} = useI18n();
  const usage = usePolled<AccountUsage[]>("/api/claude-configs/usage", USAGE_POLL_MS);
  const account = usage.data?.find((item) => item.configDir === configDir);
  const subagents = status?.subagents ?? [];
  // Model and context follow the timeline shown; a picked subagent not listed yet shows neither.
  const agent = subagents.find((item) => item.agentId === selected) ?? null;
  const reply: ReplyCells | null = selected === null ? status : agent;
  const cells = [
    ...(status === null ? [] : placeCells(status)), ...(reply === null ? [] : replyCells(reply)), ...limitCells(account, t),
  ].filter((cell) => cell !== false);
  const running = subagents.filter((item) => item.status === "running").length;
  const background = status?.background ?? [];
  const monitors = background.filter((task) => task.kind === "monitor").length;
  const mode = status?.permissionMode ?? null;
  return (
    <div className="statusline">
      <p className="sl-cells">
        {cells.length === 0 ? <span className="sl-cell sl-glyph">{t.readingStatus}</span> : cells}
      </p>
      <p className="sl-mode">
        <span className="sl-glyph">▸▸</span>
        {/* The mode is the terminal's English wording: lang keeps uppercase from writing "EDİTS" on the Turkish panel. */}
        <span className="chip chip-neutral" lang={mode === null ? undefined : "en"}>{mode === null ? t.modeUnknown : MODE_LABEL[mode] ?? `${mode} mode`}</span>
        {running > 0 && <span className="label">{t.subagentsRunning(running)}</span>}
        {background.length > 0 && <span className="label">{t.backgroundCount(background.length - monitors, monitors)}</span>}
        <ContextButton sessionId={sessionId} agentId={selected} agentType={agent?.agentType ?? null} />
      </p>
      {subagents.length > 0 && <SubagentList subagents={subagents} selected={selected} onSelect={onSelect} />}
      {background.length > 0 && <BackgroundList tasks={background} />}
    </div>
  );
};
