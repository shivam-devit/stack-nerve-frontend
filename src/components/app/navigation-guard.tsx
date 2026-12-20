"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";

import { ConfirmDialog } from "./confirm-dialog";

type Guard = { title: string; body: string };
type GuardContext = { guard: Guard | null; setGuard: (guard: Guard | null) => void; request: (href: string) => boolean };

const Context = createContext<GuardContext | null>(null);

/**
 * Lets one page ask for confirmation before in-app navigation (and warn before the tab closes),
 * e.g. while a one-time temporary password is on screen and not yet confirmed as shared.
 */
export function NavigationGuardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [guard, setGuard] = useState<Guard | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const request = useCallback(
    (href: string) => {
      if (!guard) return true;
      setPending(href);
      return false;
    },
    [guard],
  );

  useEffect(() => {
    if (!guard) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [guard]);

  const value = useMemo(() => ({ guard, setGuard, request }), [guard, request]);
  return (
    <Context.Provider value={value}>
      {children}
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        icon={TriangleAlert}
        tone="warn"
        title={guard?.title ?? "Leave this page?"}
        description={guard?.body}
        confirmLabel="Leave anyway"
        onConfirm={() => {
          const href = pending;
          setGuard(null);
          setPending(null);
          if (href) router.push(href);
        }}
      />
    </Context.Provider>
  );
}

/** Registers a guard while `active` is true. */
export function useLeaveGuard(active: boolean, guard: Guard) {
  const context = useContext(Context);
  const setGuard = context?.setGuard;
  const { title, body } = guard;
  useEffect(() => {
    if (!setGuard) return;
    setGuard(active ? { title, body } : null);
    return () => setGuard(null);
  }, [active, setGuard, title, body]);
}

/** A Link that respects the current page's leave guard. */
export function GuardedLink({ href, onNavigate, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const context = useContext(Context);
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        if (context && !context.request(href)) event.preventDefault();
        onNavigate?.(event);
      }}
      {...props}
    />
  );
}
