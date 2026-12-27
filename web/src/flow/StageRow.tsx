import {Trash2} from "lucide-react";
import {FLOW_MOVES} from "../../../shared/cards";
import {moveStage, removeStage, setAgent, setAuto, setInitial, setMove, type Flow} from "../../../shared/flow";
import {useI18n} from "../i18n/context";

/**
 * One stage of a class's flow: its place, the agent a session starts as in it, whether that agent starts by itself,
 * and the stage each move takes a card to from here. A stage with cards, the initial one, or the last one, cannot go.
 */

type Props = {flow: Flow; stage: string; cards: number; agents: string[] | null; onChange: (flow: Flow) => void};

const orNull = (value: string): string | null => (value === "" ? null : value);

export const StageRow = ({flow, stage, cards, agents, onChange}: Props) => {
  const {t} = useI18n();
  const agent = flow.work.agents?.[stage] ?? "";
  // Until the list is here the agent is only shown; once it is, one the project lacks is marked.
  const unlisted = agent !== "" && !(agents ?? []).includes(agent);
  const at = flow.stages.indexOf(stage);
  return (
    <tr>
      <td className="flow-order">
        <button type="button" className="btn btn-small" disabled={at === 0} aria-label={t.flowUp(stage)}
          onClick={() => onChange(moveStage(flow, stage, -1))}>↑</button>
        <button type="button" className="btn btn-small" disabled={at === flow.stages.length - 1} aria-label={t.flowDown(stage)}
          onClick={() => onChange(moveStage(flow, stage, 1))}>↓</button>
      </td>
      <th scope="row">{stage}</th>
      <td>{cards}</td>
      <td>
        <input type="radio" name="flow-initial" checked={flow.initial === stage} aria-label={`${t.flowInitial}: ${stage}`}
          onChange={() => onChange(setInitial(flow, stage))} />
      </td>
      <td>
        <select value={agent} className={unlisted && agents !== null ? "flow-missing" : ""} aria-label={`${t.agent}: ${stage}`}
          onChange={(event) => onChange(setAgent(flow, stage, orNull(event.target.value)))}>
          <option value="">{t.noAgent}</option>
          {unlisted && <option value={agent}>{agents === null ? agent : t.flowMissingAgent(agent)}</option>}
          {(agents ?? []).map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </td>
      <td>
        <input type="checkbox" checked={flow.work.auto?.includes(stage) ?? false} disabled={agent === ""}
          title={agent === "" ? t.flowAutoNeedsAgent : undefined} aria-label={`${t.flowAuto}: ${stage}`}
          onChange={(event) => onChange(setAuto(flow, stage, event.target.checked))} />
      </td>
      {FLOW_MOVES.map((move) => (
        <td key={move}>
          <select value={flow.work[move]?.[stage] ?? ""} aria-label={`${t.flowMoves[move]}: ${stage}`}
            onChange={(event) => onChange(setMove(flow, move, stage, orNull(event.target.value)))}>
            <option value="">{t.flowNoMove}</option>
            {flow.stages.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </td>
      ))}
      <td>
        <button type="button" className="btn btn-small" disabled={cards > 0 || flow.initial === stage || flow.stages.length === 1}
          title={cards > 0 ? t.flowHasCards(cards) : flow.initial === stage ? t.flowIsInitial : undefined} onClick={() => onChange(removeStage(flow, stage))}><Trash2 size={14} aria-hidden="true" />{t.flowRemove}</button>
      </td>
    </tr>
  );
};
