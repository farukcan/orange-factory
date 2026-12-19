import {spawn} from "node:child_process";

/** Opens a URL in the browser, or a folder in the file manager, the way a double click would. */
export const systemOpen = (target: string): void => {
  const command = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open";
  spawn(command, [target], {stdio: "ignore", detached: true})
    .on("error", (error) => console.warn("orange-factory: could not open it; open it yourself", {command, target, error: error.message}))
    .unref();
};
