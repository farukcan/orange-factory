import type {commandsTr} from "./commands.tr";

/** English strings of the Commands page, like commands.tr.ts. */

export const commandsEn: typeof commandsTr = {
  navCommands: "Commands",
  commandsTitle: "justfile recipes",
  commandsName: "Command",
  commandsDoc: "Description",
  commandsGroup: "Group",
  commandsEmpty: "The justfile has no recipes to list",
  commandsNoFile: "This project has no justfile",
  commandsNoFileHint: "Add a file named justfile to the project root; its recipes are listed here. Example:",
  commandsExample: "# Run the tests\ntest:\n    npm test\n\n# Build the project\n[group('release')]\nbuild:\n    npm run build\n",
  commandsNoJust: "There is a justfile, but just is not installed (not found on PATH).",
  commandsInstall: "Install just",
  commandsBroken: "just could not read this justfile:",
};
