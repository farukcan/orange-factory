import type {BackgroundTask} from "../../../shared/sessions";
import {useI18n} from "../i18n/context";
import {elapsed} from "./status-format";

/** The status line's background rows: each shell and Monitor with its description or command, run time and state. */

export const BackgroundList = ({tasks}: {tasks: BackgroundTask[]}) => {
  const {t} = useI18n();
  return (
    <ul className="sl-agents">
      {tasks.map((task) => (
        <li key={task.id} className="sl-agent sl-task">
          <span className="sl-mark" />
          <strong>{task.kind}</strong>
          <span className="sl-desc">{task.label}</span>
          <span className="sl-time">{elapsed(Math.max(0, (Date.now() - Date.parse(task.startedAt)) / 1000), t.units)}</span>
          <span className={`chip sl-state-${task.status === "running" ? "running" : "quiet"}`}>{t.backgroundStatus[task.status]}</span>
        </li>
      ))}
    </ul>
  );
};
