import path from "node:path";
import {ROOT} from "../config.js";

/** A path typed on the command line, as the index spells it: "./docs/ideas/" or "<project>/docs/ideas" → "docs/ideas". */
export const pathArg = (value: string): string => (path.isAbsolute(value) ? path.relative(ROOT, value) : value).replace(/^(\.\/)+/, "").replace(/\/+$/, "");
