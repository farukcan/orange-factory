import {serve} from "@hono/node-server";
import {spawn} from "node:child_process";
import {createApp} from "./app.js";
import {HOST, ROOT} from "./config.js";
import {findPort} from "./port.js";

/** `orange-factory [serve]`: the panel for the project in the current folder. */

const USAGE = "usage: orange-factory [serve]";

const openBrowser = (url: string): void => {
  const command = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open";
  spawn(command, [url], {stdio: "ignore", detached: true})
    .on("error", (error) => console.warn("orange-factory: could not open a browser; open the URL yourself", {command, error: error.message}))
    .unref();
};

const command = process.argv[2] ?? "serve";
if (command !== "serve") {
  console.error(USAGE);
  process.exit(2);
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
