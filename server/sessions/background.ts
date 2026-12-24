import {z} from "zod";
import type {BackgroundTask} from "../../shared/sessions.js";
import {openedAt} from "../claude/open-sessions.js";
import {openTasks} from "../transcripts/background.js";

/** The shells and Monitors a session runs in the background, for its status line. */

const taskSchema = z.object({task_id: z.string(), task_type: z.string(), description: z.string(), start_time: z.number()});

/**
 * A panel session's, from the list Claude Code keeps sending (`background_tasks_changed`). Subagents are on it too and
 * have their own rows; a Monitor reads `local_bash` like a shell, so `monitors` names those.
 * shortcut: undocumented list; a task in another shape is left out, though it still counts as running.
 */
export const panelBackground = (tasks: unknown[], monitors: ReadonlySet<string>): BackgroundTask[] => tasks.flatMap((task) => {
  const {success, data} = taskSchema.safeParse(task);
  if (!success || (data.task_type !== "local_bash" && !monitors.has(data.task_id))) {
    return [];
  }
  return [{id: data.task_id, kind: monitors.has(data.task_id) ? "monitor" : "shell", label: data.description,
    startedAt: new Date(data.start_time).toISOString(), status: "running"}];
});

/** Any other session's, from its transcript: those the process that has it open now started; none once it is closed. */
export const terminalBackground = async (transcriptPath: string, configDir: string, sessionId: string): Promise<BackgroundTask[]> => {
  const since = await openedAt(configDir, sessionId);
  if (since === null) {
    return [];
  }
  return (await openTasks(transcriptPath))
    .filter((task) => task.startedAt >= since && (task.endsBy === null || task.endsBy > Date.now()))
    .map(({id, kind, label, startedAt}) => ({id, kind, label, startedAt: new Date(startedAt).toISOString(), status: "unseen"}));
};
