/** HTTP contract shared by the panel server and the web UI (files: see files.ts). */

/** The project the panel runs for: the folder the CLI started in. */
export type ProjectInfo = {name: string; root: string};

/** Another project's panel that answers right now (server/panels.ts). */
export type RunningPanel = ProjectInfo & {port: number};
