import {memo} from "react";
import type {TimelineEvent} from "../../../../shared/sessions";
import {time} from "../../format";
import {useI18n} from "../../i18n/context";
import {arg, sameItem, toItems, type Item} from "./items";
import {ImageStrip, numbered, type Shot} from "./parts";
import {RichText} from "./Rich";
import {ToolCard} from "./ToolCard";
import "../../styles/session.css";

/**
 * A session as a reading timeline: the person's messages, Claude's replies as markdown, tool calls
 * as cards with their results, runs of image reads as one gallery, and a working line while
 * Claude is busy.
 */

const ImagesRow = ({item}: {item: Extract<Item, {kind: "images"}>}) => {
  const {t} = useI18n();
  // Each read's first picture, titled with its own file.
  const shots = item.calls.flatMap((call): Shot[] =>
    (call.result?.images.slice(0, 1) ?? []).map((url) => ({url, title: arg(call.tool.input, "file_path")})));
  const pending = item.calls.length - shots.length;
  return (
    <>
      <p className="label">{t.imagesRead(item.calls.length, pending)}</p>
      <ImageStrip shots={shots} />
    </>
  );
};

const Body = ({item, userLabel}: {item: Item; userLabel: string}) => {
  const {t} = useI18n();
  switch (item.kind) {
    case "user":
      return (
        <div className="tl-bubble">
          <p className="tl-who"><span>{userLabel}</span>{item.event.via === "panel" && <span className="tl-via">{t.viaPanel}</span>}</p>
          {item.event.text !== "" && <pre className="tl-plain">{item.event.text}</pre>}
          {item.event.images.length > 0 && <ImageStrip shots={numbered(item.event.images, t.attachedImage)} />}
        </div>
      );
    case "assistant":
      return <RichText text={item.event.text} />;
    case "tool":
      return <ToolCard call={item.call} />;
    case "images":
      return <ImagesRow item={item} />;
  }
};

const atOf = (item: Item): string => (item.kind === "tool" ? item.call.tool.at : item.kind === "images" ? item.at : item.event.at);

const Row = memo(({item, userLabel}: {item: Item; userLabel: string}) => {
  const {t} = useI18n();
  return (
    <div className={`tl-row tl-row-${item.kind}`}>
      <span className="tl-time">{time(atOf(item), t.locale)}</span>
      <div className="tl-body"><Body item={item} userLabel={userLabel} /></div>
    </div>
  );
}, (before, after) => before.userLabel === after.userLabel && sameItem(before.item, after.item));

const keyOf = (item: Item): string => (item.kind === "tool" ? item.call.tool.id : item.kind === "images" ? item.id : item.event.id);

// `userLabel`: who wrote the user turns — the person, or for a subagent the session that briefed it.
type Props = {events: TimelineEvent[]; hidden: number; working: boolean; userLabel: string};

export const Timeline = ({events, hidden, working, userLabel}: Props) => {
  const {t} = useI18n();
  return (
  <div className="tl">
    {hidden > 0 && <p className="label tl-hidden">{t.olderHidden(hidden)}</p>}
    {toItems(events).map((item) => <Row key={keyOf(item)} item={item} userLabel={userLabel} />)}
    {working && <p className="tl-working" role="status"><span className="tl-dot" />{t.claudeWorking}</p>}
  </div>
  );
};
