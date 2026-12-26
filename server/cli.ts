import {ASKS_HELP, REDIRECTED_FROM} from "./main-folder.js"; // First: it picks the folder config.ts reads as the project.
import {HTTPException} from "hono/http-exception";
import path from "node:path";
import {isLanguage} from "../shared/catalog.js";
import {createCard} from "./cards/write.js";
import {pathArg} from "./commands/pathArg.js";
import {serveCommand} from "./commands/serve.js";
import {validateCommand} from "./commands/validate.js";
import {workStartCommand} from "./commands/work-start.js";
import {ensureCacheDir, ROOT, VERSION} from "./config.js";
import {installDecisions} from "./decisions/install.js";
import {hooksStatus, installHooks} from "./hooks/install.js";

/** The `orange-factory` command, run in the project folder (docs/spec.md §8). */

const USAGE = 'usage: orange-factory [serve] | validate [path] | card new <class-path> "<title>" | work start <CARD> [--account <dir>] | decisions install [folder] [tr|en] | hooks install | --version | --help';

const usage = (): number => {
  console.error(USAGE);
  return 2;
};

const run = async ([command, ...rest]: string[]): Promise<number> => {
  // Before the switch, so no command acts on it: `serve --help` must not start the panel, nor `card new` open a card.
  if (ASKS_HELP) {
    console.log(USAGE);
    return 0;
  }
  switch (command ?? "serve") {
    case "serve":
      await serveCommand();
      return 0;
    case "--version":
      console.log(VERSION);
      return 0;
    case "validate":
      return rest.length > 1 ? usage() : validateCommand(rest[0] ?? null);
    case "card": {
      if (rest[0] !== "new" || rest.length !== 3) {
        return usage();
      }
      const card = await createCard({classPath: pathArg(rest[1]), title: rest[2], fields: {}, body: ""});
      // From a worktree the relative path would name a file that is not there.
      console.log(REDIRECTED_FROM === null ? card.path : path.join(ROOT, card.path));
      return 0;
    }
    case "work": {
      const [action, cardId, flag, account] = rest;
      const withAccount = rest.length === 4 && flag === "--account" && account !== "";
      if (action !== "start" || (rest.length !== 2 && !withAccount) || cardId.startsWith("-")) {
        return usage();
      }
      return workStartCommand(cardId, withAccount ? account : null);
    }
    case "decisions": {
      const language = rest[2] ?? "tr";
      if (rest[0] !== "install" || rest.length > 3 || !isLanguage(language)) {
        return usage();
      }
      const report = await installDecisions(pathArg(rest[1] ?? "docs"), language);
      const line = (items: string[]): string => items.join(", ") || "-";
      console.log(`created: ${line(report.created)}\nalready there, tracked: ${line(report.tracked)}\nalready there, own version (left as is): ${line(report.local)}`);
      return 0;
    }
    case "hooks":
      if (rest[0] !== "install" || rest.length !== 1) {
        return usage();
      }
      await ensureCacheDir();
      await installHooks();
      console.log(`hooks ${await hooksStatus()}: .orange-factory/hooks/, .claude/settings.local.json (new sessions get them)`);
      return 0;
    default:
      return usage();
  }
};

// The guards the panel answers with (404, 409, …) are the command's errors too: one line, exit 1.
try {
  process.exitCode = await run(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof HTTPException)) {
    throw error;
  }
  console.error(`orange-factory: ${error.message}`);
  process.exitCode = 1;
}
