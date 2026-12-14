import {randomUUID} from "node:crypto";
import type {PermissionDecision, PermissionRequest} from "../../shared/sessions.js";
import {fail} from "../http.js";
import {publish} from "./bus.js";

/**
 * Permission prompts of panel sessions. The MCP bridge (`permission-bridge.ts`) files a request
 * and polls for the decision; the browser shows a card and posts the user's answer. Requests live
 * in memory: a panel restart drops them and the bridge answers "deny" for the lost ones.
 */

type Pending = {request: PermissionRequest; decision: PermissionDecision | null};

const pending = new Map<string, Pending>();

export const createPermission = (sessionId: string, toolName: string, input: unknown): PermissionRequest => {
  const request: PermissionRequest = {id: randomUUID(), sessionId, toolName, input, createdAt: new Date().toISOString()};
  pending.set(request.id, {request, decision: null});
  publish(sessionId, {type: "permission", request});
  return request;
};

/** undefined: unknown id (panel restarted); null: still waiting for the user. */
export const permissionDecision = (id: string): PermissionDecision | null | undefined => {
  const entry = pending.get(id);
  if (entry === undefined || entry.decision === null) {
    return entry === undefined ? undefined : null;
  }
  pending.delete(id);
  return entry.decision;
};

export const decidePermission = (id: string, decision: PermissionDecision): void => {
  const entry = pending.get(id);
  if (entry === undefined) {
    return fail(409, `permission ${id} is not pending (already answered, or the panel restarted)`);
  }
  if (decision.behavior === "answer" && entry.request.toolName !== "AskUserQuestion") {
    fail(400, `answers are for AskUserQuestion; permission ${id} is for ${entry.request.toolName}`);
  }
  entry.decision = decision;
  publish(entry.request.sessionId, {type: "permission_resolved", id});
};

/** Every prompt still waiting for the user, oldest first (the overview answers them in place). */
export const pendingPermissions = (): PermissionRequest[] =>
  [...pending.values()].filter((entry) => entry.decision === null).map((entry) => entry.request);

export const pendingFor = (sessionId: string): PermissionRequest[] =>
  pendingPermissions().filter((request) => request.sessionId === sessionId);

/** A stopped session's open prompts can never be answered; drop them. */
export const dropSession = (sessionId: string): void => {
  for (const [id, entry] of pending) {
    if (entry.request.sessionId === sessionId) {
      pending.delete(id);
      publish(sessionId, {type: "permission_resolved", id});
    }
  }
};
