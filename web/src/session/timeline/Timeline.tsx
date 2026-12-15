import {memo, useEffect, useRef} from "react";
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
 * Claude is busy. A `focus` event (a search hit) is scrolled to once and marked.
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

const keyOf = (item: Item): string => (item.kind === "tool" ? item.call.tool.id : item.kind === "images" ? item.id : item.event.id);

const Row = memo(({item, userLabel, focused}: {item: Item; userLabel: string; focused: boolean}) => {
  const {t} = useI18n();
  return (
    <div className={`tl-row tl-row-${item.kind}${focused ? " tl-row-focus" : ""}`} data-event-id={keyOf(item)}>
      <span className="tl-time">{time(atOf(item), t.locale)}</span>
      <div className="tl-body"><Body item={item} userLabel={userLabel} /></div>
    </div>
  );
}, (before, after) => before.userLabel === after.userLabel && before.focused === after.focused && sameItem(before.item, after.item));

// `userLabel`: who wrote the user turns — the person, or for a subagent the session that briefed it.
type Props = {events: TimelineEvent[]; hidden: number; working: boolean; userLabel: string; focus: string | null};

export const Timeline = ({events, hidden, working, userLabel, focus}: Props) => {
  const {t} = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const scrolledTo = useRef<string | null>(null);
  useEffect(() => {
    if (focus === null) {
      scrolledTo.current = null;
      return;
    }
    const row = scrolledTo.current === focus ? null : box.current?.querySelector(`[data-event-id="${CSS.escape(focus)}"]`);
    if (row !== null && row !== undefined) {
      row.scrollIntoView({block: "center"});
      scrolledTo.current = focus;
    }
  }, [focus, events.length]);
  return (
  <div className="tl" ref={box}>
    {hidden > 0 && <p className="label tl-hidden">{t.olderHidden(hidden)}</p>}
    {toItems(events).map((item) => <Row key={keyOf(item)} item={item} userLabel={userLabel} focused={keyOf(item) === focus} />)}
    {working && <p className="tl-working" role="status"><span className="tl-dot" />{t.claudeWorking}</p>}
  </div>
  );
};
