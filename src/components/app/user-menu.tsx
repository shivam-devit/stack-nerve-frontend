"use client";

import { LogOut, Moon, Sun } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";

import { ConfirmDialog } from "./confirm-dialog";
import { GuardedLink } from "./navigation-guard";
import { useSignOut } from "./session-clock";

const themeListeners = new Set<() => void>();

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

const isDark = () => document.documentElement.classList.contains("dark");

/** Theme preference only (never authentication data) is kept in localStorage. */
function setTheme(dark: boolean) {
  window.localStorage.setItem("sn-theme", dark ? "dark" : "light");
  document.documentElement.classList.toggle("dark", dark);
  themeListeners.forEach((listener) => listener());
}

/** Sidebar footer: who is signed in (opens Session & security), sign out, theme. */
export function UserMenu({ displayName, username, initials }: { displayName: string; username: string; initials: string }) {
  const { signOut, busy } = useSignOut();
  const [confirming, setConfirming] = useState(false);
  // The server can't know the saved theme; the client reads it after hydration.
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);

  return (
    <div className="flex flex-col gap-1">
      <GuardedLink
        href="/account"
        className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-ink no-underline hover:bg-hover"
        aria-label={`${displayName}: session and security`}
      >
        <span className="grid size-7 flex-none place-items-center rounded-full bg-[linear-gradient(140deg,#3C4A66,#1B2333)] text-2xs font-semibold text-white" aria-hidden>
          {initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{displayName}</span>
          <span className="mono block truncate text-2xs! text-ink-3">{username}</span>
        </span>
      </GuardedLink>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" className="flex-1 justify-start" onClick={() => setConfirming(true)} disabled={busy}>
          <LogOut aria-hidden />
          Sign out
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={dark ? "Use light theme" : "Use dark theme"}
          onClick={() => {
            setTheme(!dark);
          }}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        icon={LogOut}
        title="Sign out?"
        description="This ends this session immediately on the server."
        confirmLabel="Sign out"
        busy={busy}
        onConfirm={() => void signOut()}
      />
    </div>
  );
}
