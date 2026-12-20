import { ApiError, toApiError, unreachable } from "./problem";

type Method = "GET" | "POST" | "PUT" | "DELETE";

type RequestOptions = {
  body?: unknown;
  /** Required by the contract for sensitive creations. Keep it stable across retries of one submission. */
  idempotencyKey?: string;
};

/** The CSRF cookie is readable by design (double-submit); the session cookie is HttpOnly and never touched. */
function csrfToken(): string | undefined {
  for (const part of document.cookie.split("; ")) {
    const [name, ...rest] = part.split("=");
    if (name === "sn_csrf" || name === "__Host-sn_csrf") return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/**
 * Browser-side call to the backend through the same-origin `/api/v1` rewrite, so the session
 * cookie stays first-party, HttpOnly and SameSite=Strict.
 */
export async function apiRequest<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers({ accept: "application/json" });
  if (options.body !== undefined) headers.set("content-type", "application/json");
  if (method !== "GET") {
    const token = csrfToken();
    if (token) headers.set("x-csrf-token", token);
  }
  if (options.idempotencyKey) headers.set("idempotency-key", options.idempotencyKey);

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers,
      credentials: "same-origin",
      cache: "no-store",
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw unreachable();
  }
  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

export { ApiError };
