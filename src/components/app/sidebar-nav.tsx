"use client";

import {
  Building2,
  Globe,
  History,
  House,
  KeyRound,
  LayoutGrid,
  Settings,
  SlidersHorizontal,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import type { NavIcon, NavItem } from "./nav-config";

const ICONS: Record<NavIcon, LucideIcon> = {
  home: House,
  overview: LayoutGrid,
  sliders: SlidersHorizontal,
  building: Building2,
  history: History,
  settings: Settings,
  users: Users,
  key: KeyRound,
  globe: Globe,
  grid: LayoutGrid,
  shield: ShieldCheck,
};

export function SidebarNav({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex flex-col gap-px">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => document.documentElement.removeAttribute("data-nav-open")}
            className={cn(
              "flex h-[34px] items-center gap-2.5 rounded-md border border-transparent px-2 text-sm font-medium text-ink-2 no-underline hover:bg-hover hover:text-ink",
              active && "border-line bg-surface font-semibold text-ink shadow-xs [&>svg]:text-brand-text",
            )}
          >
            <Icon className="size-4 flex-none" aria-hidden />
            {item.label}
          </Link>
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
