import { redirect } from "next/navigation";
import { cache } from "react";

import { ApiError } from "./api/problem";
import { hasSessionCookie, serverGet, tryServerGet } from "./api/server";
import type { CurrentSession, Organization, Role } from "./api/types";

export type SessionState =
  | { kind: "ok"; session: CurrentSession; serverNow: number }
  | { kind: "signed-out" }
  | { kind: "ended" }
  | { kind: "ip-denied" }
  | { kind: "unavailable" };

/** One backend call per request, shared by every layout and page that needs the session. */
export const loadSession = cache(async (): Promise<SessionState> => {
  if (!(await hasSessionCookie())) return { kind: "signed-out" };
  try {
    const session = await serverGet<CurrentSession>("/api/v1/auth/session");
    return { kind: "ok", session, serverNow: Date.now() };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.is("unauthenticated")) return { kind: "ended" };
    if (error.is("ip_not_allowed")) return { kind: "ip-denied" };
    return { kind: "unavailable" };
  }
});

/** Redirects anyone without a valid session. Frontend checks are UX only: the backend authorizes every call. */
export async function requireSession(): Promise<{ session: CurrentSession; serverNow: number } | { unavailable: true }> {
  const state = await loadSession();
  switch (state.kind) {
    case "ok":
      return { session: state.session, serverNow: state.serverNow };
    case "signed-out":
      redirect("/login");
    case "ended":
      redirect("/session-ended");
    case "ip-denied":
      redirect("/access-denied?reason=ip");
    case "unavailable":
      return { unavailable: true };
  }
}

export const ROLE_HOME: Record<Role, string> = {
  PLATFORM_SUPER_ADMIN: "/platform",
  ORGANIZATION_ADMIN: "/organization",
  DEVELOPER: "/workspace",
};

export const ROLE_LABEL: Record<Role, string> = {
  PLATFORM_SUPER_ADMIN: "Platform Super Admin",
  ORGANIZATION_ADMIN: "Organization Admin",
  DEVELOPER: "Developer",
};

/** The caller's own organization (organization roles only); null when unavailable. */
export const loadOwnOrganization = cache(async () => {
  const state = await loadSession();
  if (state.kind !== "ok" || !state.session.user.organization_id) return null;
  const result = await tryServerGet<Organization>("/api/v1/organization");
  return result.ok ? result.data : null;
});
