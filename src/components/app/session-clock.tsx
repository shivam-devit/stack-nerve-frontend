"use client";

import { Clock, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { ApiError, apiRequest } from "@/lib/api/client";
import type { CurrentSession } from "@/lib/api/types";
import { cn } from "@/lib/utils";

const SESSION_MAX_MS = 120 * 60 * 1000;
/** The absolute-limit banner appears in the last 10 minutes. */
const ABSOLUTE_WARN_MS = 10 * 60 * 1000;
/** The "are you still there?" dialog appears in the last 2 idle minutes. */
const IDLE_WARN_MS = 2 * 60 * 1000;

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

/** m:ss (or h:mm:ss) for a countdown; never negative. */
export function countdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

/**
 * Counts down to the backend's authoritative deadlines (`expires_at`, `idle_expires_at`). It never
 * extends a session itself: deadlines change only when the backend returns new ones after a real
 * request. The server ends the session regardless of what this clock shows.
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
        (error: unknown) => {
          // Only a real "no session" answer ends the session here; a network blip leaves the clock running.
          if (error instanceof ApiError && error.is("unauthenticated")) router.replace("/session-ended?reason=revoked");
        },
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
    if (absoluteLeftMs <= 0) router.replace("/session-ended?reason=absolute");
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
  return (
    <ClockContext.Provider value={value}>
      {children}
      <IdleDialog />
    </ClockContext.Provider>
  );
}

/** Sidebar timer: time to the 120-minute limit, plus time to idle sign-out. */
export function SessionMeter() {
  const { absoluteLeftMs, idleLeftMs } = useClock();
  const low = absoluteLeftMs <= ABSOLUTE_WARN_MS;
  const width = `${Math.min(100, Math.max(0, (absoluteLeftMs / SESSION_MAX_MS) * 100))}%`;
  return (
    <div
      role="timer"
      aria-label="Session time left"
      title="Sessions last at most 120 minutes after sign-in, and end after 30 minutes without activity"
      className={cn(
        "flex flex-col gap-1 rounded-md border px-2.5 py-2 text-xs",
        low ? "border-warn-border bg-warn-bg text-warn" : "border-line-subtle bg-panel text-ink-2",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <Clock className="size-3.5 flex-none" aria-hidden />
          Session
        </span>
        <b className={cn("font-semibold tabular-nums", low ? "text-warn" : "text-ink")}>{countdown(absoluteLeftMs)}</b>
      </span>
      <span className="block h-1 overflow-hidden rounded-full bg-line">
        <i className={cn("block h-full rounded-full transition-[width] duration-1000", low ? "bg-warn" : "bg-brand")} style={{ width }} />
      </span>
      <span className="text-2xs text-ink-3">
        Idle sign-out in <span className="tabular-nums">{countdown(idleLeftMs)}</span>
      </span>
    </div>
  );
}

/** Banner in the last 10 minutes before the absolute limit, which can't be extended. */
export function SessionBanner() {
  const { absoluteLeftMs } = useClock();
  if (absoluteLeftMs > ABSOLUTE_WARN_MS) return null;
  return (
    <div role="status" className="flex items-center gap-2.5 border-b border-warn-border bg-warn-bg px-5 py-2.5 text-sm text-warn">
      <Clock className="size-4 flex-none" aria-hidden />
      <span className="min-w-0 flex-1">
        Your session ends in <b className="tabular-nums">{countdown(absoluteLeftMs)}</b> (120-minute limit).{" "}
        <span className="text-ink-2">It can&apos;t be extended; save your work and sign in again.</span>
      </span>
    </div>
  );
}

/** Shown in the last idle minutes. "Stay signed in" makes one real request; it never touches the 120-minute limit. */
function IdleDialog() {
  const { absoluteLeftMs, idleLeftMs, staySignedIn, signOut, busy } = useClock();
  // Not worth asking when the absolute limit ends the session first anyway.
  const open = idleLeftMs > 0 && idleLeftMs <= IDLE_WARN_MS && absoluteLeftMs > idleLeftMs;
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : void staySignedIn())}>
      <DialogContent className="max-w-[440px]" showCloseButton={false}>
        <DialogBody className="flex-row items-start gap-3.5">
          <span className="grid size-10 flex-none place-items-center rounded-lg border border-warn-border bg-warn-bg text-warn">
            <Clock className="size-5" aria-hidden />
          </span>
          <div className="flex flex-col gap-1.5">
            <DialogTitle>Are you still there?</DialogTitle>
            <DialogDescription>
              You&apos;ll be signed out in <b className="text-ink tabular-nums">{countdown(idleLeftMs)}</b> because nothing has happened for a
              while. Staying signed in doesn&apos;t extend the 120-minute limit.
            </DialogDescription>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button onClick={() => void signOut()} disabled={busy}>
            <LogOut aria-hidden />
            Sign out
          </Button>
          <Button variant="primary" onClick={() => void staySignedIn()} disabled={busy} autoFocus>
            Stay signed in
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function useSignOut() {
  const { signOut, busy } = useClock();
  return { signOut, busy };
}

/** Live countdowns for in-page session cards. */
export function useSessionCountdown() {
  const { absoluteLeftMs, idleLeftMs } = useClock();
  return { absoluteLeftMs, idleLeftMs, low: absoluteLeftMs <= ABSOLUTE_WARN_MS };
}
