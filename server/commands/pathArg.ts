/** A path typed on the command line, as the index spells it: "./docs/ideas/" → "docs/ideas". */
export const pathArg = (value: string): string => value.replace(/^(\.\/)+/, "").replace(/\/+$/, "");
