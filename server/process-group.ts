/**
 * Child processes in their own process group (`detached: true`): a signal reaches whatever the child
 * started too, but the group outlives the panel, so the panel ends it when it closes.
 * shortcut: a panel killed with SIGKILL still leaves its groups running; keep a pid file if that ever happens.
 */

const STOP_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

const live = new Set<number>();

const errnoOf = (error: unknown): string | undefined => (error as NodeJS.ErrnoException).code;

/** Signals the whole group; what is gone already needs no signal. */
export const killGroup = (pid: number, signal: NodeJS.Signals): void => {
  try {
    process.kill(-pid, signal);
  } catch (error) {
    if (errnoOf(error) === "EPERM") {
      // Nothing left in it that the panel may signal (a `sudo` child). Throwing in a timer would end the panel.
      console.error("orange-factory: may not signal a process group", {pid, signal});
    } else if (errnoOf(error) !== "ESRCH") {
      throw error;
    }
  }
};

export const groupAlive = (pid: number): boolean => {
  try {
    process.kill(-pid, 0);
    return true;
  } catch (error) {
    return errnoOf(error) === "EPERM"; // there, but another user's
  }
};

const killAll = (): void => live.forEach((pid) => killGroup(pid, "SIGKILL"));

const onSignal = (signal: NodeJS.Signals): void => {
  killAll();
  process.kill(process.pid, signal); // the listener is gone (`once`): this one ends the panel
};

/** Ends the group when the panel closes, until the returned function is called. */
export const stopWithPanel = (pid: number): (() => void) => {
  if (live.size === 0) {
    STOP_SIGNALS.forEach((signal) => process.once(signal, onSignal));
    process.once("exit", killAll); // a crash
  }
  live.add(pid);
  return () => {
    if (live.delete(pid) && live.size === 0) {
      STOP_SIGNALS.forEach((signal) => process.off(signal, onSignal));
      process.off("exit", killAll);
    }
  };
};
