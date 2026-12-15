/**
 * How a session search matches (docs/spec.md §4 "Arama"), shared by the panel and the server: every
 * word of the query in the same text, in any order, ignoring case; i, ı, İ and I count as one letter.
 */

/** A message search starts at this many characters; a shorter query only filters by name. */
export const MESSAGE_SEARCH_MIN = 2;

// Turkish lower case keeps one character per character (English "İ" → "i̇" would not), then ı joins i.
// shortcut: assumes lower-casing keeps the length (true but for rare ligatures), so folded offsets index the original.
export const foldText = (text: string): string => text.toLocaleLowerCase("tr").replace(/ı/g, "i");

export const queryWords = (query: string): string[] => foldText(query).split(/\s+/).filter((word) => word !== "");

export const matchesAll = (folded: string, words: string[]): boolean => words.every((word) => folded.includes(word));

export type MarkedPart = {text: string; hit: boolean};

/** `text` cut into runs, those where a query word occurs marked: for highlighting a snippet. */
export const markWords = (text: string, words: string[]): MarkedPart[] => {
  const folded = foldText(text);
  const marked = new Array<boolean>(text.length).fill(false);
  for (const word of words.filter((item) => item !== "")) {
    // Each find starts past the last one (a word is never empty), so the loop ends within text.length steps.
    for (let at = folded.indexOf(word); at !== -1; at = folded.indexOf(word, at + word.length)) {
      marked.fill(true, at, at + word.length);
    }
  }
  const parts: MarkedPart[] = [];
  for (let index = 0; index < text.length; index += 1) {
    const last = parts.at(-1);
    if (last !== undefined && last.hit === marked[index]) {
      last.text += text[index];
    } else {
      parts.push({text: text[index], hit: marked[index]});
    }
  }
  return parts;
};
