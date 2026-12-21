import type {ProjectInfo, RunningPanel} from "../../../shared/api";
import {usePolled} from "../api";
import {useI18n} from "../i18n/context";
import {ErrorLine} from "./ui";

/**
 * The project's name in the sidebar. While other panels run it opens a list of links to them: a
 * disclosure, not a <select>, so arrowing through it with the keyboard never navigates by itself.
 */

const REFRESH_MS = 10_000;

// This page's own host name: from localhost to 127.0.0.1 is cross-site, which the other panel refuses.
const panelUrl = (port: number): string => `http://${location.hostname}:${port}/`;

export const ProjectSwitcher = ({project}: {project: ProjectInfo}) => {
  const {t} = useI18n();
  const {data, error, reload} = usePolled<RunningPanel[]>("/api/panels", REFRESH_MS);
  return (
    <>
      {data === null || data.length === 0 ? <p className="brand-project" title={project.root}>{project.name}</p> : (
        <details className="brand-project" onToggle={(event) => { if (event.currentTarget.open) { reload(); } }}>
          <summary title={project.root}>{project.name}<span className="sr-only">, {t.switchProject}</span></summary>
          <ul>
            {data.map((panel) => (
              <li key={panel.root}>
                <a href={panelUrl(panel.port)} title={panel.root}>
                  <span>{panel.name}</span>
                  <span className="muted">:{panel.port}</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
      <ErrorLine error={error} />
    </>
  );
};
