import { cookies, headers } from "next/headers";

import { ApiError, toApiError, unreachable } from "./problem";

/** Server-only: never exposed to the browser (no NEXT_PUBLIC_ prefix). */
const API_URL = process.env.STACKNERVE_API_URL ?? "http://127.0.0.1:9999";

const FORWARDED_COOKIES = ["sn_session", "sn_csrf", "__Host-sn_session", "__Host-sn_csrf"];

type Query = Record<string, string | number | undefined | null>;

function buildUrl(path: string, query?: Query): string {
  const url = new URL(path, API_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
}

/**
 * GET a backend resource on behalf of the signed-in browser. Forwards only the session cookies
 * and the client address chain; the backend decides whether to trust the forwarded address.
 */
export async function serverGet<T>(path: string, query?: Query): Promise<T> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const cookieHeader = FORWARDED_COOKIES.flatMap((name) => {
    const value = cookieStore.get(name)?.value;
    return value ? [`${name}=${value}`] : [];
  }).join("; ");

  const outgoing = new Headers({ accept: "application/json" });
  if (cookieHeader) outgoing.set("cookie", cookieHeader);
  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) outgoing.set("x-forwarded-for", forwardedFor);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), { headers: outgoing, cache: "no-store" });
  } catch {
    throw unreachable();
  }
  if (!response.ok) throw await toApiError(response);
  return (await response.json()) as T;
}

export async function hasSessionCookie(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.has("sn_session") || cookieStore.has("__Host-sn_session");
}

export type Loaded<T> = { ok: true; data: T } | { ok: false; error: ApiError };

/** For page sections that render their own error state instead of failing the whole route. */
export async function tryServerGet<T>(path: string, query?: Query): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await serverGet<T>(path, query) };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, error };
    throw error;
  }
}
