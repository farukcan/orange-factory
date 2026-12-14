import {serve} from "@hono/node-server";
import {spawn} from "node:child_process";
import {createApp} from "../app.js";
import {ensureCacheDir, HOST, ROOT} from "../config.js";
import {findPort} from "../port.js";
import {sweepSubagentCopies} from "../sessions/subagent-copy.js";

/** `orange-factory [serve]`: the panel for the project in the current folder. */

const openBrowser = (url: string): void => {
  const command = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open";
  spawn(command, [url], {stdio: "ignore", detached: true})
    .on("error", (error) => console.warn("orange-factory: could not open a browser; open the URL yourself", {command, error: error.message}))
    .unref();
};

export const serveCommand = async (): Promise<void> => {
  // Created up front with its .gitignore: inbox, session notes and probe copies all live under it.
  await ensureCacheDir();
  const swept = await sweepSubagentCopies();
  if (swept > 0) {
    console.warn("orange-factory: removed subagent copies a stopped context probe left behind", {count: swept});
  }
  const port = await findPort(HOST, ROOT);
  const url = `http://${HOST}:${port}`;
  serve({fetch: createApp(port).fetch, hostname: HOST, port}, () => {
    console.log(`orange-factory: ${url}  (project: ${ROOT})`);
    // Only for a person at a terminal: a panel started by a script or an agent opens no windows.
    if (process.stdout.isTTY) {
      openBrowser(url);
    }
  });
};
