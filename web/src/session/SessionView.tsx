import {useEffect, useLayoutEffect, useMemo, useState} from "react";
import type {SessionStatus} from "../../../shared/sessions";
import {usePolled} from "../api";
import {Chip, ErrorLine} from "../components/ui";
import {shortId} from "../format";
import {useI18n} from "../i18n/context";
import {navigate, sessionHref, type EventFocus} from "../router";
import {Composer} from "./Composer";
import {FocusTimeline} from "./FocusTimeline";
import {LIVENESS_TONE} from "./liveness-tone";
import {PermissionCard} from "./PermissionCard";
import {StatusLine} from "./StatusLine";
import {SubagentLinksContext, type SubagentLinks} from "./subagent-links";
import {useFollowBottom} from "./useFollowBottom";
import {useSessionStream} from "./useSessionStream";

/**
 * Live session: timeline that follows new events while you are at the bottom, prompts, message
 * box, status line. A subagent picked in the status line (or from its Agent card) takes the
 * timeline's place; the session's permission prompts stay under it, since a subagent's land there.
 * `focus` (a search hit) opens the subagent it is in and the timeline on it.
 */

const STATUS_POLL_MS = 3000;

type Props = {sessionId: string; focus: EventFocus | null; onStarted: (sessionId: string) => void};

export const SessionView = ({sessionId, focus, onStarted}: Props) => {
  const {t} = useI18n();
  const view = useSessionStream(`/api/sessions/${sessionId}/stream`);
  const status = usePolled<SessionStatus>(`/api/sessions/${sessionId}/status`, STATUS_POLL_MS);
  const [agentId, setAgentId] = useState<string | null>(focus?.agent ?? null);
  // Another hit of the same session (Back / Forward) may be in another timeline.
  useEffect(() => { if (focus !== null) { setAgentId(focus.agent); } }, [focus?.event, focus?.agent]);
  const agentView = useSessionStream(agentId === null ? null : `/api/sessions/${sessionId}/subagents/${agentId}/stream`);
  const shown = agentId === null ? view : agentView;
  const focused = focus !== null && focus.agent === agentId ? focus.event : null;
  // Opened on a search hit, the view never follows new events; going to the end leaves the hit.
  const {scroller, following, onScroll, onClick, jump, hold} = useFollowBottom(focused !== null ? `focus:${focused}`
    : `${agentId}:${shown.events.length}:${view.permissions.length}:${view.queue.length}`);
  // The message box, the status line and markdown come after the hit is scrolled to: it keeps its place through them.
  useLayoutEffect(() => (focused === null ? undefined : hold(".tl-row-focus")), [focused]);
  const latest = (): void => { navigate(sessionHref(sessionId)); jump(); };
  const subagents = status.data?.subagents ?? [];
  const agent = subagents.find((item) => item.agentId === agentId) ?? null;
  // Rebuilt only when the call → subagent pairs change, not on every status poll.
  const pairs = subagents.flatMap((item) => (item.toolUseId === null ? [] : [`${item.toolUseId}=${item.agentId}`])).join(",");
  const links = useMemo((): SubagentLinks => {
    const byCall = new Map(pairs === "" ? [] : pairs.split(",").map((pair) => pair.split("=") as [string, string]));
    return {agentFor: (toolUseId) => byCall.get(toolUseId) ?? null, open: (id) => { setAgentId(id); jump(); }};
    // `jump` only sets state and scrolls the same element: a stale copy behaves the same.
  }, [pairs]);
  const select = (id: string | null): void => {
    setAgentId(id);
    jump();
  };
  const liveness = view.state?.liveness ?? "inactive";
  // A terminal session's state is read from its transcript: it is busy until its last word is Claude's.
  const last = view.events.at(-1);
  const working = liveness === "panel_running" || (liveness === "terminal_active" && last !== undefined && last.kind !== "assistant");
  return (
    <section className="session-view">
      <div className="session-bar">
        <div className="row">
          <Chip tone={LIVENESS_TONE[liveness]}>{t.liveness[liveness]}</Chip>
          <span className="mono-id">{t.sessionLabel(shortId(sessionId))}{view.state === null ? "" : ` · ${view.state.configDir}`}</span>
          {!view.connected && <span className="mono-id">{t.awaitingConnection}</span>}
        </div>
        {(!following || focused !== null) && <button type="button" className="btn" onClick={focused !== null ? latest : jump}>{t.jumpToEnd}</button>}
      </div>
      {agentId !== null && (
        <div className="subagent-bar">
          <button type="button" className="btn" onClick={() => select(null)}>{t.backToSession}</button>
          <span className="tl-tag">{agent?.agentType ?? "subagent"}</span>
          <span className="tl-title">{agent?.description ?? agentId}</span>
          {agent !== null && <span className="label">{t.subagentStatus[agent.status]}</span>}
        </div>
      )}
      <ErrorLine error={view.streamError} />
      {agentId !== null && <ErrorLine error={agentView.streamError} />}
      <div className="session-scroll" ref={scroller} onScroll={onScroll} onClick={onClick}>
        {/* One child that stays, whatever it shows: the scroller watches its size. */}
        <div className="session-content">
          <SubagentLinksContext.Provider value={links}>
            <FocusTimeline key={agentId ?? "session"} stream={shown} focus={focused}
              windowUrl={`/api/sessions/${sessionId}${agentId === null ? "" : `/subagents/${agentId}`}/window`}
              working={agentId === null ? working : agent?.status === "running"} userLabel={agentId === null ? t.you : t.task}
              onLatest={latest} />
          </SubagentLinksContext.Provider>
          {view.permissions.map((request) => <PermissionCard key={request.id} request={request} />)}
        </div>
      </div>
      <Composer sessionId={sessionId} state={view.state} queue={view.queue} onStarted={onStarted} />
      <ErrorLine error={status.error} />
      <StatusLine sessionId={sessionId} configDir={view.state?.configDir ?? null} status={status.data} selected={agentId} onSelect={select} />
    </section>
  );
};
