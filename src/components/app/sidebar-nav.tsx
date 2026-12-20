"use client";

import { Building2, Database, History, House, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { GuardedLink } from "./navigation-guard";
import type { NavIcon, NavItem, UpcomingItem } from "./nav-config";

const ICONS: Record<NavIcon, LucideIcon> = {
  home: House,
  building: Building2,
  history: History,
  shield: ShieldCheck,
  users: Users,
  database: Database,
};

const closeNav = () => document.documentElement.removeAttribute("data-nav-open");

export function SidebarNav({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-px">
      <span className="eyebrow px-2 pb-1">{label}</span>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <GuardedLink
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={closeNav}
            className={cn(
              "flex h-[34px] items-center gap-2.5 rounded-md border border-transparent px-2 text-sm font-medium text-ink-2 no-underline hover:bg-hover hover:text-ink",
              active && "border-line bg-surface font-semibold text-ink shadow-xs [&>svg]:text-brand-text",
            )}
          >
            <Icon className="size-4 flex-none" aria-hidden />
            {item.label}
          </GuardedLink>
        );
      })}
    </nav>
  );
}

/** Features of a later phase: visible so admins know they're coming, but not links. */
export function UpcomingNav({ items }: { items: UpcomingItem[] }) {
  return (
    <nav aria-label="Coming later" className="flex flex-col gap-px">
      <span className="eyebrow px-2 pb-1">Phase 3</span>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <span key={item.label} aria-disabled="true" className="flex h-[34px] items-center gap-2.5 px-2 text-sm font-medium text-ink-3">
            <Icon className="size-4 flex-none" aria-hidden />
            {item.label}
            <span className="ml-auto rounded-full border border-line px-1.5 text-2xs">Soon</span>
          </span>
        );
      })}
    </nav>
  );
}

export function NavToggle({ mode }: { mode: "open" | "close" }) {
  return (
    <button
      type="button"
      aria-label={mode === "open" ? "Open navigation" : "Close navigation"}
      className="grid size-7 place-items-center rounded-sm text-ink-2 hover:bg-hover hover:text-ink lg:hidden"
      onClick={() => {
        const root = document.documentElement;
        if (mode === "open") root.setAttribute("data-nav-open", "");
        else root.removeAttribute("data-nav-open");
      }}
    >
      {mode === "open" ? (
        <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      )}
    </button>
  );
}
