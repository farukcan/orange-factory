/**
 * An Edit as removed and added lines. Lines both sides share at the start and end are trimmed to
 * a little context, so a one-line change in a long block reads as one line.
 */

const CONTEXT = 2;

const split = (text: string): string[] => (text === "" ? [] : text.split("\n"));

/** How many leading lines `a` and `b` share, counting from the start (or, reversed, the end). */
const shared = (a: string[], b: string[]): number => {
  const limit = Math.min(a.length, b.length);
  for (let index = 0; index < limit; index += 1) {
    if (a[index] !== b[index]) {
      return index;
    }
  }
  return limit;
};

type Line = {sign: " " | "-" | "+"; text: string};

export const Diff = ({before, after}: {before: string; after: string}) => {
  const a = split(before);
  const b = split(after);
  const head = shared(a, b);
  const tail = shared(a.slice(head).reverse(), b.slice(head).reverse());
  const rows: Line[] = [
    ...a.slice(Math.max(0, head - CONTEXT), head).map((text): Line => ({sign: " ", text})),
    ...a.slice(head, a.length - tail).map((text): Line => ({sign: "-", text})),
    ...b.slice(head, b.length - tail).map((text): Line => ({sign: "+", text})),
    ...a.slice(a.length - tail, a.length - tail + CONTEXT).map((text): Line => ({sign: " ", text})),
  ];
  return (
    <pre className="tl-diff">
      {rows.map((row, index) => (
        <span key={index} className={row.sign === "-" ? "del" : row.sign === "+" ? "add" : "ctx"}>{row.sign} {row.text}{"\n"}</span>
      ))}
    </pre>
  );
};
