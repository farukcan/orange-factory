import {Fragment} from "react";
import type {JsonValue} from "../../../../shared/sessions";

/** Small pieces of the timeline's tool cards: a shell line, tool output, arguments, pictures. */

export const Shell = ({command}: {command: string}) => (
  <pre className="tl-shell"><span className="tl-prompt" aria-hidden="true">$ </span>{command}</pre>
);

export const Output = ({text, error}: {text: string; error: boolean}) => (
  <pre className={error ? "tl-out tl-out-error" : "tl-out"}>{text}</pre>
);

// Longer or multi-line strings get a block of their own.
const INLINE_LIMIT = 120;

const Value = ({value}: {value: JsonValue}) => {
  if (typeof value === "string") {
    return value.includes("\n") || value.length > INLINE_LIMIT ? <pre className="tl-out">{value}</pre> : <code>{value}</code>;
  }
  return <code>{JSON.stringify(value)}</code>;
};

/** Every argument of a call, for tools without a view of their own. */
export const KeyValues = ({input}: {input: {[key: string]: JsonValue}}) => (
  <dl className="tl-kv">
    {Object.entries(input).map(([key, value]) => (
      <Fragment key={key}><dt>{key}</dt><dd><Value value={value} /></dd></Fragment>
    ))}
  </dl>
);

export type Shot = {url: string; title: string};

/** Pictures sharing one title, numbered when there are several (a call's screenshots, a message's pastes). */
export const numbered = (urls: string[], title: string): Shot[] =>
  urls.map((url, index) => ({url, title: urls.length > 1 ? `${title} · ${index + 1}/${urls.length}` : title}));

/** Pictures a call returned or a person pasted; each opens full size in a new tab. */
export const ImageStrip = ({shots}: {shots: Shot[]}) => (
  <div className="tl-shots">
    {shots.map((shot) => (
      <a key={shot.url} className="lb-trigger" href={shot.url} target="_blank" rel="noreferrer" title={shot.title}>
        <img src={shot.url} alt={shot.title} loading="lazy" />
      </a>
    ))}
  </div>
);
