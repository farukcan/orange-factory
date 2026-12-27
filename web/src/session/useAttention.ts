import {useEffect, useRef} from "react";
import type {Card} from "../../../shared/cards";
import type {PermissionRequest, SessionSummary} from "../../../shared/sessions";
import {useI18n} from "../i18n/context";

/**
 * What needs the person: a new permission prompt, a new pending human decision, or a panel session
 * that finished its turn. The tab title (page-title.ts) is written here, behind the count of open
 * prompts and decisions; each new event raises a browser notification when the tab is hidden and
 * notifications are allowed (the sidebar asks for that permission). Null is a list not loaded yet:
 * nothing to compare.
 */

const notify = (title: string, body: string): void => {
  if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
    new Notification(title, {body});
  }
};

/** Ids in `now` that `seen` lacks; the first list (seen still null) only records what is already open. */
const fresh = (seen: Set<string> | null, now: string[]): string[] => (seen === null ? [] : now.filter((id) => !seen.has(id)));

export const useAttention = (sessions: SessionSummary[] | null, permissions: PermissionRequest[] | null, decisions: Card[] | null, title: string): void => {
  const {t} = useI18n();
  const seenPrompts = useRef<Set<string> | null>(null);
  const seenDecisions = useRef<Set<string> | null>(null);
  const running = useRef<Set<string> | null>(null);
  const count = (permissions?.length ?? 0) + (decisions?.length ?? 0);
  useEffect(() => {
    document.title = count === 0 ? title : `(${count}) ${title}`;
  }, [count, title]);
  useEffect(() => {
    if (permissions === null || decisions === null) {
      return;
    }
    const newPrompts = fresh(seenPrompts.current, permissions.map((request) => request.id));
    permissions.filter((request) => newPrompts.includes(request.id))
      .forEach((request) => notify(t.notifyPermission, `${request.toolName} · ${request.sessionId.slice(0, 8)}`));
    const newDecisions = fresh(seenDecisions.current, decisions.map((card) => card.id));
    decisions.filter((card) => newDecisions.includes(card.id)).forEach((card) => notify(t.notifyDecision, `${card.id} · ${card.title ?? card.slug}`));
    seenPrompts.current = new Set(permissions.map((request) => request.id));
    seenDecisions.current = new Set(decisions.map((card) => card.id));
  }, [permissions, decisions, t]);
  useEffect(() => {
    if (sessions === null) {
      return;
    }
    const now = new Set(sessions.filter((session) => session.liveness === "panel_running").map((session) => session.sessionId));
    if (running.current !== null) {
      sessions.filter((session) => running.current?.has(session.sessionId) && !now.has(session.sessionId))
        .forEach((session) => notify(t.notifyFinished, session.title ?? session.sessionId.slice(0, 8)));
    }
    running.current = now;
  }, [sessions, t]);
};
