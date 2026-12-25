import {Chip} from "../components/ui";
import {useI18n} from "../i18n/context";
import {useFollowBottom} from "../session/useFollowBottom";
import type {RecipeRun} from "./runs";

/** How a run stands and what it printed; scrolls along with the output until you scroll up. */

const RunState = ({run}: {run: RecipeRun}) => {
  const {t} = useI18n();
  switch (run.state) {
    case "running":
      return <Chip tone="live">{t.commandsRunning}</Chip>;
    case "stopping":
      return <Chip tone="waiting">{t.commandsStopping}</Chip>;
    case "ended":
      return <Chip tone="neutral">{typeof run.exit === "number" ? t.commandsExit(run.exit) : t.commandsKilled(run.exit ?? "?")}</Chip>;
  }
};

export const RunOutput = ({run, clear}: {run: RecipeRun; clear: (name: string) => void}) => {
  const {t} = useI18n();
  const {scroller, onScroll} = useFollowBottom(`${run.startedAt}:${run.printed}`);
  return (
    <div className="run-output">
      <div className="run-head">
        <div role="status"><RunState run={run} /></div>
        {run.state === "ended" && (
          <button type="button" className="btn" aria-label={`${t.commandsClear}: ${run.name}`} onClick={() => clear(run.name)}>{t.commandsClear}</button>
        )}
      </div>
      {run.output !== "" && (
        <div className="run-text" ref={scroller} onScroll={onScroll} tabIndex={0} role="region" aria-label={t.commandsOutput(run.name)}>
          <pre>{run.output}</pre>
        </div>
      )}
    </div>
  );
};
