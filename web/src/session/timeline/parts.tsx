import {Fragment} from "react";
import type {JsonValue} from "../../../../shared/sessions";
import {ZoomButton} from "../../lightbox/ZoomButton";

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

/** Pictures a call returned or a person pasted; each opens in the viewer, which goes through the strip. */
export const ImageStrip = ({shots}: {shots: Shot[]}) => (
  <div className="tl-shots">
    {shots.map((shot, index) => (
      <ZoomButton key={shot.url} pictures={shots.map(({url, title}) => ({url, alt: "", name: title}))} index={index}>
        <img src={shot.url} alt={shot.title} title={shot.title} loading="lazy" />
      </ZoomButton>
    ))}
  </div>
);
