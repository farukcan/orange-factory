import {renameSync, writeFileSync} from "node:fs";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {isLanguage, type Language} from "../shared/catalog.js";
import {CACHE_DIR, ensureCacheDir} from "./config.js";

/** The panel's UI language, as the browser last reported it; on disk, so a restarted panel knows it before a page is opened. */

const FILE = path.join(CACHE_DIR, "panel-language");

export const savePanelLanguage = async (language: Language): Promise<void> => {
  await ensureCacheDir();
  // Renamed into place, so a `work start` never reads half a file; sync, so two tabs at once do not share the temporary one.
  writeFileSync(`${FILE}.${process.pid}.tmp`, language);
  renameSync(`${FILE}.${process.pid}.tmp`, FILE);
};

/** English while no browser has opened the panel (AD-025). */
export const panelLanguage = async (): Promise<Language> => {
  const saved = await readFile(FILE, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") {
      return "en";
    }
    throw error;
  });
  if (!isLanguage(saved)) {
    throw new Error(`${FILE}: unknown language "${saved}"; reload the panel in the browser to write it again`);
  }
  return saved;
};
