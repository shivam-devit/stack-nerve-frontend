"use client";

import { Clock } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api/client";
import type { CurrentSession } from "@/lib/api/types";
import { cn } from "@/lib/utils";

const SESSION_MAX_MS = 120 * 60 * 1000;
const WARN_MS = 5 * 60 * 1000;

type Clock = {
  absoluteLeftMs: number;
  idleLeftMs: number;
  staySignedIn: () => Promise<void>;
  signOut: () => Promise<void>;
  busy: boolean;
};

const ClockContext = createContext<Clock | null>(null);

function useClock(): Clock {
  const value = useContext(ClockContext);
  if (!value) throw new Error("Session clock used outside its provider");
  return value;
}

export function minutesLeft(ms: number): number {
  return Math.max(0, Math.ceil(ms / 60000));
}

/**
 * Counts down to the backend's authoritative deadlines. It never extends a session itself:
 * deadlines change only when the backend returns new ones after a real request.
 */
export function SessionClockProvider({
  expiresAt,
  idleExpiresAt,
  serverNow,
  children,
}: {
  expiresAt: string;
  idleExpiresAt: string;
  serverNow: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [deadlines, setDeadlines] = useState({ absolute: Date.parse(expiresAt), idle: Date.parse(idleExpiresAt) });
  const [skew] = useState(() => serverNow - Date.now());
  const [now, setNow] = useState(() => Date.now() + skew);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now() + skew), 1000);
    return () => window.clearInterval(timer);
  }, [skew]);

  const sync = useCallback(
    () =>
      apiRequest<CurrentSession>("GET", "/api/v1/auth/session").then(
        (session) => setDeadlines({ absolute: Date.parse(session.expires_at), idle: Date.parse(session.idle_expires_at) }),
        () => router.replace("/session-ended"),
      ),
    [router],
  );

  // Navigating loads server data, which the backend counts as activity: re-read the deadlines
  // after each client-side navigation (the first render already has fresh ones from the server).
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    void sync();
  }, [pathname, sync]);

  const absoluteLeftMs = deadlines.absolute - now;
  const idleLeftMs = deadlines.idle - now;

  useEffect(() => {
    if (absoluteLeftMs <= 0) router.replace("/session-ended?reason=expired");
    else if (idleLeftMs <= 0) router.replace("/session-ended?reason=idle");
  }, [absoluteLeftMs, idleLeftMs, router]);

  const staySignedIn = useCallback(async () => {
    setBusy(true);
    await sync();
    setBusy(false);
  }, [sync]);

  const signOut = useCallback(async () => {
    setBusy(true);
    try {
      await apiRequest<void>("POST", "/api/v1/auth/logout");
    } catch {
      // The session may already be gone; either way the user ends up signed out.
    }
    router.replace("/login?signed_out=1");
    router.refresh();
  }, [router]);

  const value = useMemo(
    () => ({ absoluteLeftMs, idleLeftMs, staySignedIn, signOut, busy }),
    [absoluteLeftMs, idleLeftMs, staySignedIn, signOut, busy],
  );
  return <ClockContext.Provider value={value}>{children}</ClockContext.Provider>;
}

export function SessionMeter() {
  const { absoluteLeftMs } = useClock();
  const low = absoluteLeftMs <= WARN_MS;
  const width = `${Math.min(100, Math.max(0, (absoluteLeftMs / SESSION_MAX_MS) * 100))}%`;
  return (
    <div
      title="Sessions last at most 120 minutes after sign-in, and end after 30 minutes idle"
      className={cn(
        "flex items-center gap-2 rounded-md border px-2.5 py-2 text-xs",
        low ? "border-warn-border bg-warn-bg text-warn" : "border-line-subtle bg-panel text-ink-2",
      )}
    >
      <Clock className="size-3.5 flex-none" aria-hidden />
      <div className="flex-1">
        <span>
          <b className={cn("font-semibold tabular-nums", low ? "text-warn" : "text-ink")}>{minutesLeft(absoluteLeftMs)} min</b> left in
          session
        </span>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
          <i className={cn("block h-full rounded-full transition-[width] duration-1000", low ? "bg-warn" : "bg-brand")} style={{ width }} />
        </div>
      </div>
    </div>
  );
}

export function SessionBanner() {
  const { absoluteLeftMs, idleLeftMs, staySignedIn, signOut, busy } = useClock();
  if (absoluteLeftMs <= WARN_MS) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2.5 border-b border-warn-border bg-warn-bg px-5 py-2.5 text-sm text-warn">
        <Clock className="size-4 flex-none" aria-hidden />
        <span className="min-w-0 flex-1">
          <b>{minutesLeft(absoluteLeftMs)} min left in your session.</b>{" "}
          <span className="text-ink-2">Sessions end 120 minutes after sign-in and can&apos;t be extended. Save your work.</span>
        </span>
        <Button size="sm" onClick={signOut} disabled={busy}>
          Sign in again now
        </Button>
      </div>
    );
  }
  if (idleLeftMs <= WARN_MS) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2.5 border-b border-warn-border bg-warn-bg px-5 py-2.5 text-sm text-warn">
        <Clock className="size-4 flex-none" aria-hidden />
        <span className="min-w-0 flex-1">
          <b>Still there?</b>{" "}
          <span className="text-ink-2">You&apos;ll be signed out in {minutesLeft(idleLeftMs)} min because of inactivity.</span>
        </span>
        <Button size="sm" variant="primary" onClick={staySignedIn} disabled={busy}>
          Stay signed in
        </Button>
      </div>
    );
  }
  return null;
}

export function useSignOut() {
  const { signOut, busy } = useClock();
  return { signOut, busy };
}
