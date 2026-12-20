"use client";

import { LogOut, Monitor, Moon, MoreHorizontal, ShieldCheck, Sun } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useSignOut } from "./session-clock";

type ThemeChoice = "light" | "dark" | "system";

function readTheme(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  const stored = window.localStorage.getItem("sn-theme");
  return stored === "light" || stored === "dark" ? stored : "system";
}

/** Theme preference only (never auth data) is kept in localStorage. */
function applyTheme(choice: ThemeChoice) {
  if (choice === "system") window.localStorage.removeItem("sn-theme");
  else window.localStorage.setItem("sn-theme", choice);
  const dark = choice === "dark" || (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function UserMenu({ displayName, username, initials }: { displayName: string; username: string; initials: string }) {
  const { signOut, busy } = useSignOut();
  const [theme, setTheme] = useState<ThemeChoice>(readTheme);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-hover"
          aria-label={`Account menu for ${displayName}`}
        >
          <span className="grid size-7 flex-none place-items-center rounded-full bg-[linear-gradient(140deg,#3C4A66,#1B2333)] text-2xs font-semibold text-white">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{displayName}</span>
            <span className="mono block truncate text-2xs! text-ink-3">{username}</span>
          </span>
          <MoreHorizontal className="size-3.5 text-ink-3" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-[232px]">
        <DropdownMenuLabel className="text-xs text-ink-3">Signed in as {username}</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link href="/account" className="no-underline">
            <ShieldCheck aria-hidden />
            Account &amp; Security
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs text-ink-3">Theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => {
            const choice: ThemeChoice = value === "light" || value === "dark" ? value : "system";
            setTheme(choice);
            applyTheme(choice);
          }}
        >
          <DropdownMenuRadioItem value="light">
            <Sun aria-hidden />
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon aria-hidden />
            Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <Monitor aria-hidden />
            Match system
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={busy} onSelect={() => void signOut()}>
          <LogOut aria-hidden />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
