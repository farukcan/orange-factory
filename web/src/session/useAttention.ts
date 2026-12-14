import {useEffect, useRef} from "react";
import type {PermissionRequest, SessionSummary} from "../../../shared/sessions";
import {useI18n} from "../i18n/context";

/**
 * What needs the person: a new permission prompt, or a panel session that finished its turn. The
 * tab title carries the count of open prompts; each new event raises a browser notification when
 * the tab is hidden and notifications are allowed (the sidebar asks for that permission). Null is
 * a poll not answered yet: nothing to compare.
 */

const notify = (title: string, body: string): void => {
  if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
    new Notification(title, {body});
  }
};

export const useAttention = (sessions: SessionSummary[] | null, permissions: PermissionRequest[] | null): void => {
  const {t} = useI18n();
  const seenPrompts = useRef<Set<string> | null>(null);
  const running = useRef<Set<string> | null>(null);
  const base = useRef(document.title.replace(/^\(\d+\) /, ""));
  useEffect(() => {
    if (permissions === null) {
      return;
    }
    document.title = permissions.length === 0 ? base.current : `(${permissions.length}) ${base.current}`;
    // The first poll only records what is already open: it is not news.
    if (seenPrompts.current !== null) {
      permissions.filter((request) => !seenPrompts.current?.has(request.id))
        .forEach((request) => notify(t.notifyPermission, `${request.toolName} · ${request.sessionId.slice(0, 8)}`));
    }
    seenPrompts.current = new Set(permissions.map((request) => request.id));
  }, [permissions, t]);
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
