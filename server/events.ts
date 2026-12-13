import {watch, type FSWatcher} from "node:fs";
import path from "node:path";
import type {Context} from "hono";
import {streamSSE} from "hono/streaming";
import {isHiddenPath} from "./files/paths.js";

/**
 * Project file changes pushed to open panels over SSE (`files` events: changed paths, batched).
 * A class because it is the connector to the OS file watcher: one recursive watcher per app,
 * started by the first listener. A watcher failure goes out as a `watch-error` event, so the panel
 * says live updates stopped instead of going quietly stale; the dead watcher is dropped, so the
 * next panel to connect (the reload the message asks for) starts a new one.
 * shortcut: on Linux a recursive watch walks every folder (node_modules too); watch class folders only if that is slow.
 */

type Message = {event: "files" | "watch-error"; data: string};
type Listener = (message: Message) => void;

const DEBOUNCE_MS = 150;

export class FileEvents {
  private readonly listeners = new Set<Listener>();
  private watcher: FSWatcher | null = null;
  private pending = new Set<string>();
  private timer: NodeJS.Timeout | null = null;

  constructor(private readonly root: string) {}

  subscribe(listener: Listener): () => void {
    this.watcher ??= this.start();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private broadcast(message: Message): void {
    this.listeners.forEach((listener) => listener(message));
  }

  private flush(): void {
    this.broadcast({event: "files", data: JSON.stringify([...this.pending].sort())});
    this.pending = new Set();
    this.timer = null;
  }

  private start(): FSWatcher {
    return watch(this.root, {recursive: true}, (_event, filename) => {
      const rel = filename === null ? null : filename.split(path.sep).join("/");
      if (rel !== null && !isHiddenPath(rel)) {
        this.pending.add(rel);
        this.timer ??= setTimeout(() => this.flush(), DEBOUNCE_MS);
      }
    }).on("error", (error) => {
      console.error("orange-factory: file watcher stopped", {root: this.root, error: error.message});
      this.watcher?.close();
      this.watcher = null;
      this.broadcast({event: "watch-error", data: error.message});
    });
  }
}

export const eventStream = (events: FileEvents) => (c: Context): Response => streamSSE(c, async (stream) => {
  const closed = new Promise<void>((resolve) => stream.onAbort(resolve));
  let unsubscribe: () => void;
  try {
    unsubscribe = events.subscribe((message) => void stream.writeSSE(message));
  } catch (error) {
    // The watcher could not start (e.g. too many open files): say so on the stream and keep it open,
    // or the browser would reconnect in a silent loop.
    const message = error instanceof Error ? error.message : String(error);
    console.error("orange-factory: file watcher could not start", {error: message});
    await stream.writeSSE({event: "watch-error", data: message});
    return closed;
  }
  await closed;
  unsubscribe();
});
