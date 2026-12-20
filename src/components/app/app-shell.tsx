import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import type { CurrentSession, Organization } from "@/lib/api/types";
import { initials } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/session";
import { cn } from "@/lib/utils";

import { Wordmark } from "./logo";
import { NAV, UPCOMING } from "./nav-config";
import { NavigationGuardProvider } from "./navigation-guard";
import { SessionBanner, SessionClockProvider, SessionMeter } from "./session-clock";
import { NavToggle, SidebarNav, UpcomingNav } from "./sidebar-nav";
import { UserMenu } from "./user-menu";

function ScopeCard({ session, organization }: { session: CurrentSession; organization: Organization | null }) {
  const platform = session.user.role === "PLATFORM_SUPER_ADMIN";
  const name = platform ? "StackNerve Platform" : (organization?.name ?? "Your organization");
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-lg border p-2.5 shadow-xs",
        platform ? "border-plat bg-plat text-plat-text" : "border-line bg-surface",
      )}
    >
      <span
        className={cn(
          "grid size-[30px] flex-none place-items-center rounded-md text-2xs font-bold text-white",
          platform ? "bg-[linear-gradient(140deg,#2F55E4,#6A35D9)]" : "bg-[#0E7C86]",
        )}
        aria-hidden
      >
        {platform ? <ShieldCheck className="size-3.5" /> : initials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm leading-tight font-semibold">{name}</p>
        <p className={cn("truncate text-2xs", platform ? "text-plat-text/70" : "text-ink-3")}>
          {ROLE_LABEL[session.user.role]}
          {!platform && organization ? <span className="mono"> · {organization.slug}</span> : null}
        </p>
      </div>
    </div>
  );
}

export function AppShell({
  session,
  serverNow,
  organization,
  children,
}: {
  session: CurrentSession;
  serverNow: number;
  organization: Organization | null;
  children: ReactNode;
}) {
  const { user } = session;
  const upcoming = UPCOMING[user.role];
  return (
    <SessionClockProvider expiresAt={session.expires_at} idleExpiresAt={session.idle_expires_at} serverNow={serverNow}>
      <NavigationGuardProvider>
      <a
        href="#main"
        className="sr-only z-[90] rounded-md bg-surface px-3 py-2 shadow-lg focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <div className="grid min-h-dvh lg:grid-cols-[248px_minmax(0,1fr)]">
        <div
          aria-hidden
          className="fixed inset-0 z-[65] hidden bg-[var(--scrim)] nav-open:block lg:nav-open:hidden"
        />
        <aside
          aria-label="Primary navigation"
          className="fixed inset-y-0 left-0 z-[70] flex w-[280px] -translate-x-[105%] flex-col gap-3.5 overflow-auto border-r border-line bg-canvas px-3 py-3.5 transition-transform duration-200 nav-open:translate-x-0 nav-open:shadow-lg lg:sticky lg:top-0 lg:h-dvh lg:w-auto lg:translate-x-0 lg:border-r-0 lg:shadow-none"
        >
          <div className="flex items-center px-1.5 pt-0.5">
            <Wordmark />
            <span className="ml-auto">
              <NavToggle mode="close" />
            </span>
          </div>
          <ScopeCard session={session} organization={organization} />
          <SidebarNav items={NAV[user.role]} label={user.role === "PLATFORM_SUPER_ADMIN" ? "Platform" : "Organization"} />
          {upcoming ? <UpcomingNav items={upcoming} /> : null}
          <div className="mt-auto flex flex-col gap-2">
            <SessionMeter />
            <UserMenu displayName={user.display_name} username={user.username} initials={initials(user.display_name)} />
          </div>
        </aside>
        <div className="m-1.5 flex min-w-0 flex-col overflow-clip rounded-[14px] border border-line bg-surface shadow-sm lg:my-2 lg:mr-2 lg:ml-0">
          <SessionBanner />
          {children}
        </div>
      </div>
      </NavigationGuardProvider>
    </SessionClockProvider>
  );
}
