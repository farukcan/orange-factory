import type {contentTr} from "./content.tr";

/** English strings of the Files page's content search. */

export const contentEn: typeof contentTr = {
  searchMode: "Search by",
  searchByName: "Name",
  searchByContent: "Content",
  searchContent: "Search inside files",
  searchOptions: "Search options",
  matchCase: "Match case",
  wholeWord: "Whole word",
  useRegex: "Regular expression",
  contentSearching: "Searching…",
  contentSummary: (lines: number, files: number) => `${lines} lines · ${files} files`,
  contentLimited: "limit reached, narrow the search",
  contentNone: "No matches",
};
