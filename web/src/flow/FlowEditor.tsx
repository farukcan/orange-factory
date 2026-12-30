import {useEffect, useState} from "react";
import {FLOW_MOVES, type Card} from "../../../shared/cards";
import {addStage, type Flow, type SaveFlowRequest} from "../../../shared/flow";
import type {AgentOption} from "../../../shared/sessions";
import {messageOf, postJson, usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {ErrorLine} from "../components/ui";
import {useI18n} from "../i18n/context";
import {useLeaveGuard} from "../router";
import {StageRow} from "./StageRow";

/**
 * Edits one class's flow and saves it from the flow it started on (the server refuses it once the files moved on).
 * Left untouched, the editor follows the files.
 */

type Props = {classPath: string; latest: Flow; cards: Card[]};

// Key order is no change: an edit undone by hand leaves the flow as it was.
const sortedKeys = (_key: string, value: unknown): unknown => (value !== null && typeof value === "object" && !Array.isArray(value)
  ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))) : value);

const same = (a: Flow, b: Flow): boolean => JSON.stringify(a, sortedKeys) === JSON.stringify(b, sortedKeys);

export const FlowEditor = ({classPath, latest, cards}: Props) => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const agents = usePolled<AgentOption[]>("/api/agents", 0);
  const [base, setBase] = useState(latest);
  const [flow, setFlow] = useState(latest);
  const [stage, setStage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const agentNames = agents.data?.map((agent) => agent.name) ?? null;
  const dirty = !same(base, flow);
  useLeaveGuard(dirty ? t.flowUnsaved(classPath) : null);
  useEffect(() => {
    if (!dirty && !same(base, latest)) {
      setBase(latest);
      setFlow(latest);
    }
  }, [dirty, base, latest]);
  const change = (next: Flow): void => {
    setFlow(next);
    setSaved(false);
  };
  const save = (): void => {
    const request: SaveFlowRequest = {classPath, base, flow};
    setBusy(true);
    setError(null);
    // The index is fetched before the base moves on, so the editor never follows a stale copy back.
    postJson<{ok: boolean}>("/api/cards/flow", request).then(refresh).then(() => {
      setBase(flow);
      setSaved(true);
    }, (failure: unknown) => setError(messageOf(failure))).finally(() => setBusy(false));
  };
  const count = (name: string): number => cards.filter((card) => card.classPath === classPath && card.data[flow.field] === name).length;
  return (
    <div className="flow-editor">
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th />
              <th>{t.flowStage}</th>
              <th>{t.flowCards}</th>
              <th>{t.flowInitial}</th>
              <th>{t.agent}</th>
              <th>{t.flowAuto}</th>
              {/* "Discard" is English in every language: a Turkish uppercase would print "DİSCARD". */}
              {FLOW_MOVES.map((move) => <th key={move} lang={move === "discard" ? "en" : undefined}>{t.flowMoves[move]}</th>)}
              <th />
            </tr>
          </thead>
          <tbody>
            {flow.stages.map((name) => <StageRow key={name} flow={flow} stage={name} cards={count(name)} agents={agentNames} onChange={change} />)}
          </tbody>
        </table>
      </div>
      <form className="row" onSubmit={(event) => {
        event.preventDefault();
        change(addStage(flow, stage.trim()));
        setStage("");
      }}>
        <input type="text" value={stage} placeholder={t.flowNewStage} aria-label={t.flowNewStage} onChange={(event) => setStage(event.target.value)} />
        <button type="submit" className="btn" disabled={stage.trim() === "" || flow.stages.includes(stage.trim())}>{t.flowAddStage}</button>
      </form>
      <ErrorLine error={error} />
      {saved && <p className="notice">{t.flowSaved}</p>}
      <div className="row">
        <button type="button" className="btn btn-primary" disabled={!dirty || busy} onClick={save}>{t.flowSave}</button>
        <button type="button" className="btn" disabled={!dirty || busy} onClick={() => change(base)}>{t.cancel}</button>
      </div>
    </div>
  );
};
