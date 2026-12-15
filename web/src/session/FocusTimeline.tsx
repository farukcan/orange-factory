import type {EventWindow} from "../../../shared/sessions";
import {usePolled} from "../api";
import {ErrorLine, Loading} from "../components/ui";
import {useI18n} from "../i18n/context";
import {Timeline} from "./timeline/Timeline";
import type {StreamView} from "./useSessionStream";

/**
 * A transcript's timeline opened on one event, a search hit (docs/spec.md §4 "Arama"): the live
 * view when the event is among its events, else the events around it, not live, with a way back.
 */

type Props = {stream: StreamView; focus: string | null; windowUrl: string; working: boolean; userLabel: string; onLatest: () => void};

const AroundEvent = ({url, focus, userLabel, onLatest}: {url: string; focus: string; userLabel: string; onLatest: () => void}) => {
  const {t} = useI18n();
  const around = usePolled<EventWindow>(url, 0);
  return (
    <>
      <div className="tl-window-bar">
        <span className="label">{t.olderMessage}</span>
        <button type="button" className="btn" onClick={onLatest}>{t.backToLatest}</button>
      </div>
      <ErrorLine error={around.error} />
      {around.data === null ? (around.error === null && <Loading />)
        : <Timeline events={around.data.events} hidden={around.data.hidden} working={false} userLabel={userLabel} focus={focus} />}
    </>
  );
};

export const FocusTimeline = ({stream, focus, windowUrl, working, userLabel, onLatest}: Props) =>
  (focus === null || !stream.loaded || stream.events.some((event) => event.id === focus)
    ? <Timeline events={stream.events} hidden={stream.hidden} working={working} userLabel={userLabel} focus={focus} />
    : <AroundEvent key={focus} url={`${windowUrl}?around=${encodeURIComponent(focus)}`} focus={focus} userLabel={userLabel} onLatest={onLatest} />);
