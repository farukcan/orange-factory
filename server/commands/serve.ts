import {serve} from "@hono/node-server";
import {createApp} from "../app.js";
import {ensureCacheDir, HOST, ROOT} from "../config.js";
import {findPort} from "../port.js";
import {sweepSubagentCopies} from "../sessions/subagent-copy.js";
import {systemOpen} from "../system-open.js";

/** `orange-factory [serve]`: the panel for the project in the current folder. */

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
      systemOpen(url);
    }
  });
};
