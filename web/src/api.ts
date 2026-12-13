import {useCallback, useEffect, useState} from "react";

/** Fetch helpers: every failure surfaces the server's own error message. */

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown, url: string) {
    const message = typeof body === "object" && body !== null && "error" in body ? String(body.error) : `HTTP ${status}`;
    super(`${message} (${url})`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

const request = async <T>(method: string, url: string, body: unknown): Promise<T> => {
  const response = await fetch(url, {
    method,
    // The server refuses a write without a JSON content type (its CSRF guard).
    headers: method === "GET" ? {} : {"content-type": "application/json"},
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const isJson = (response.headers.get("content-type") ?? "").includes("application/json");
  const data: unknown = isJson ? JSON.parse(text)
    : {error: response.ok ? `expected JSON, got ${response.headers.get("content-type")}` : text === "" ? `HTTP ${response.status}` : text};
  if (!response.ok || !isJson) {
    throw new ApiError(response.status, data, url);
  }
  return data as T;
};

export const getJson = <T>(url: string): Promise<T> => request<T>("GET", url, undefined);
export const postJson = <T>(url: string, body: unknown): Promise<T> => request<T>("POST", url, body);
export const putJson = <T>(url: string, body: unknown): Promise<T> => request<T>("PUT", url, body);

export type Loaded<T> = {data: T | null; error: string | null; reload: () => void};

export const messageOf = (failure: unknown): string => (failure instanceof Error ? failure.message : String(failure));

/** GET `url` now and every `intervalMs` (0 = once); `reload` refetches on demand. */
export const usePolled = <T>(url: string, intervalMs: number): Loaded<T> => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((value) => value + 1), []);
  useEffect(() => {
    let cancelled = false;
    const load = (): void => {
      getJson<T>(url).then(
        (value) => { if (!cancelled) { setData(value); setError(null); } },
        (failure: unknown) => { if (!cancelled) { setError(messageOf(failure)); } },
      );
    };
    load();
    const timer = intervalMs > 0 ? window.setInterval(load, intervalMs) : null;
    return () => {
      cancelled = true;
      if (timer !== null) {
        window.clearInterval(timer);
      }
    };
  }, [url, intervalMs, tick]);
  return {data, error, reload};
};
