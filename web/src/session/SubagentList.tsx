import type {SubagentSummary} from "../../../shared/sessions";
import {useI18n} from "../i18n/context";
import {elapsed, modelLabel} from "./status-format";

/**
 * The status line's subagent rows, as the terminal lists background tasks: the session itself
 * first, then each subagent with its type, description, model (once it has replied), run time
 * and state. The one whose timeline is shown is marked ●.
 */

type Props = {subagents: SubagentSummary[]; selected: string | null; onSelect: (agentId: string | null) => void};

const runSeconds = (agent: SubagentSummary): number => {
  const end = agent.status === "running" || agent.status === "quiet" ? Date.now() : Date.parse(agent.lastActivityAt);
  return Math.max(0, (end - Date.parse(agent.startedAt)) / 1000);
};

export const SubagentList = ({subagents, selected, onSelect}: Props) => {
  const {t} = useI18n();
  return (
  <ul className="sl-agents">
    <li><button type="button" className={selected === null ? "sl-agent sl-on" : "sl-agent"} onClick={() => onSelect(null)}>
      <span className="sl-mark">{selected === null ? "●" : "○"}</span><strong>{t.mainSession}</strong>
    </button></li>
    {subagents.map((agent) => (
      <li key={agent.agentId}>
        <button type="button" className={selected === agent.agentId ? "sl-agent sl-on" : "sl-agent"}
          onClick={() => onSelect(agent.agentId)}>
          <span className="sl-mark">{selected === agent.agentId ? "●" : "○"}</span>
          <strong>{agent.agentType}</strong>
          <span className="sl-desc">{agent.description}</span>
          {agent.model !== null && <span className="sl-model">{modelLabel(agent.model)}</span>}
          <span className="sl-time">{elapsed(runSeconds(agent), t.units)}</span>
          <span className={`chip sl-state-${agent.status}`}>{t.subagentStatus[agent.status]}</span>
        </button>
      </li>
    ))}
  </ul>
  );
};
