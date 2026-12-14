import {readFile, stat} from "node:fs/promises";
import type {Stats} from "node:fs";

/** Reads where a missing file is a normal state; any other error throws. */

const missing = (error: NodeJS.ErrnoException): null => {
  if (error.code === "ENOENT" || error.code === "ENOTDIR") {
    return null;
  }
  throw error;
};

export const statOrNull = (file: string): Promise<Stats | null> => stat(file).catch(missing);

export const textOrNull = (file: string): Promise<string | null> => readFile(file, "utf8").catch(missing);
