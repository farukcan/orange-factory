// Orange Factory writes this file: the only place this project pins the version (HD-002).
// Templates and the allow rule name this file, so a new version changes nothing else.
import {spawnSync} from "node:child_process";
import path from "node:path";

const args = ["-y", "orange-factory@{{version}}", ...process.argv.slice(2)];
// shortcut: npm is looked for beside node (the standard installer's layout); resolve it otherwise if a manager like Volta fails.
// On Windows npx is a .cmd, which only a shell starts and a shell would re-split titles: run npm's own script.
const [command, lead] = process.platform === "win32"
  ? [process.execPath, [path.join(path.dirname(process.execPath), "node_modules/npm/bin/npx-cli.js")]]
  : ["npx", []];
const {status, error} = spawnSync(command, [...lead, ...args], {stdio: "inherit"});
if (error !== undefined) {
  throw error;
}
process.exit(status ?? 1);
