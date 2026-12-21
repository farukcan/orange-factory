import type {Context, MiddlewareHandler} from "hono";
import {HTTPException} from "hono/http-exception";
import type {ContentfulStatusCode} from "hono/utils/http-status";
import type {z} from "zod";
import {HOST} from "./config.js";

/** Request helpers shared by the routes: body validation, the loopback guard, JSON errors. */

export const fail = (status: ContentfulStatusCode, message: string): never => {
  throw new HTTPException(status, {message});
};

/**
 * Loopback is no boundary for a browser: any web page can send requests to 127.0.0.1. Refuses a
 * request addressed to another host name (DNS rebinding), any request a browser marks as coming
 * from another site (embedding project scripts, probing for files; another local panel is
 * "same-site") except one: a same-site top-level navigation to the page itself (`GET /`), which is how
 * one panel links to another. A frame (`Sec-Fetch-Dest: iframe`, clickjacking) stays refused. Also
 * refuses a cross-site write (CSRF): a write must come from the panel's own origin, or from a
 * non-browser client (no Origin), and carry a JSON body, which a cross-site form or no-cors fetch
 * cannot send. The page itself has one address: on `localhost` it redirects to 127.0.0.1, because only
 * that is ours (another app may hold the same port on ::1) and panels link to each other there.
 * A link to `localhost` from another local app is refused: the redirect turns it into a cross-site request.
 */
export const requestGuard = (port: number): MiddlewareHandler => {
  const hosts = new Set([`${HOST}:${port}`, `localhost:${port}`]);
  const origins = new Set([...hosts].map((host) => `http://${host}`));
  return async (c, next) => {
    const host = c.req.header("host") ?? "";
    if (!hosts.has(host)) {
      fail(403, `host "${host}" is not the panel's; open http://${HOST}:${port}`);
    }
    const site = c.req.header("sec-fetch-site");
    const opensPage = site === "same-site" && c.req.method === "GET" && c.req.path === "/"
      && c.req.header("sec-fetch-mode") === "navigate" && c.req.header("sec-fetch-dest") === "document";
    if (site === "cross-site" || (site === "same-site" && !opensPage)) {
      fail(403, `${site} ${c.req.method} ${c.req.path} refused`);
    }
    if (host !== `${HOST}:${port}` && c.req.method === "GET" && c.req.path === "/") {
      return c.redirect(`http://${HOST}:${port}/`);
    }
    if (c.req.method !== "GET" && c.req.method !== "HEAD") {
      const origin = c.req.header("origin");
      if (origin !== undefined && !origins.has(origin)) {
        fail(403, `cross-site ${c.req.method} from ${origin} refused`);
      }
      if (!(c.req.header("content-type") ?? "").startsWith("application/json")) {
        fail(415, `${c.req.method} ${c.req.path} must send content-type: application/json`);
      }
    }
    return next();
  };
};

const jsonBody = async (c: Context): Promise<unknown> => {
  try {
    return await c.req.json();
  } catch (error) {
    return fail(400, `${c.req.method} ${c.req.path}: body is not valid JSON (${(error as Error).message})`);
  }
};

export const parseBody = async <T>(c: Context, schema: z.ZodType<T>): Promise<T> => {
  const result = schema.safeParse(await jsonBody(c));
  if (!result.success) {
    fail(400, result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "));
  }
  return result.data as T;
};

const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A Claude Code session id (UUID): it names files and goes on command lines, so nothing else passes. */
export const requireSessionId = (sessionId: string): string => {
  if (!SESSION_ID.test(sessionId)) {
    fail(400, `not a session id: ${sessionId}`);
  }
  return sessionId;
};

/** JSON error body for every failure; unexpected errors keep their message for the UI's error line. */
export const onError = (error: Error, c: Context): Response => {
  if (error instanceof HTTPException) {
    return c.json({error: error.message}, error.status);
  }
  console.error(error);
  return c.json({error: error.message}, 500);
};
