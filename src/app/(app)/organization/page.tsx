import { ChevronRight, Clock, History, PauseCircle, ShieldCheck, UserPlus, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardHeader } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { Metric } from "@/components/app/metric";
import { Notice } from "@/components/app/notice";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Button } from "@/components/ui/button";
import { PolicyCard } from "@/components/app/policy-card";
import { Avatar, RoleBadge } from "@/features/members/member-badges";
import { OUTCOMES, SECURITY_ACTIONS } from "@/lib/api/labels";
import { tryServerGet } from "@/lib/api/server";
import type { MemberPage, SecurityEventPage } from "@/lib/api/types";
import { formatDate, formatDateTime, humanize, initials } from "@/lib/format";
import { loadOwnOrganization, loadSession } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Organization overview" };

async function Figures() {
  const [result, state] = await Promise.all([tryServerGet<MemberPage>("/api/v1/organization/members", { limit: 100 }), loadSession()]);
  if (!result.ok) {
    return (
      <Card>
        <ApiErrorState error={result.error} retryHref="/organization" what="members" />
      </Card>
    );
  }
  const { items, next_cursor: more } = result.data;
  const count = (predicate: (m: (typeof items)[number]) => boolean) => items.filter(predicate).length;
  const activeAdmins = count((m) => m.role === "ORGANIZATION_ADMIN" && m.status === "active");
  const pending = items.filter((m) => m.status === "pending_activation");
  const hint = more ? "Across the first 100 members" : undefined;
  const me = state.kind === "ok" ? state.session.user.id : undefined;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={Users} label="Active members" value={count((m) => m.status === "active")} hint={hint} />
        <Metric icon={ShieldCheck} label="Active Organization Admins" value={activeAdmins} hint={hint} />
        <Metric icon={Clock} label="Pending activation" value={pending.length} hint="Waiting for first sign-in" />
        <Metric icon={PauseCircle} label="Suspended" value={count((m) => m.status === "suspended")} hint="Can't sign in" />
      </div>
      {activeAdmins < 2 && !more ? (
        <Notice
          tone="warn"
          title="Only one active Organization Admin"
          action={
            <Button asChild size="sm">
              <Link href="/organization/members">Review admins</Link>
            </Button>
          }
        >
          If that account is lost, nobody can manage this organization. Activate or add a second admin.
        </Notice>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                Waiting for activation
                <span className="rounded-full bg-panel px-1.5 text-2xs font-semibold text-ink-3">{pending.length}</span>
              </span>
            }
            description="Members who haven't completed their first sign-in."
            actions={
              <Button asChild variant="ghost" size="sm">
                <Link href="/organization/members?status=pending_activation">
                  View all
                  <ChevronRight aria-hidden />
                </Link>
              </Button>
            }
          />
          {pending.length ? (
            <ul className="divide-y divide-line-subtle">
              {pending.slice(0, 5).map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/organization/members/${m.id}`}
                    className="flex items-center gap-3 px-4 py-2.5 text-ink no-underline hover:bg-hover"
                  >
                    <Avatar initials={initials(m.display_name)} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{m.display_name}</span>
                      <span className="mono block truncate text-2xs! text-ink-3">{m.username}</span>
                    </span>
                    <RoleBadge role={m.role} />
                    <span className="hidden text-xs text-ink-3 sm:inline">Created {formatDate(m.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Clock} title="Everyone has activated">
              New members appear here until they complete their first sign-in.
            </EmptyState>
          )}
        </Card>
        <Suspense fallback={<Card><TableSkeleton columns={2} rows={5} /></Card>}>
          <RecentSecurityEvents people={Object.fromEntries(items.map((m) => [m.id, m.username]))} currentUserId={me} />
        </Suspense>
      </div>
      <PolicyCard title="Session policy" description="Set by the platform. Applies to everyone in this organization." />
    </>
  );
}

const OUTCOME_TONE = { success: "bg-ok", failure: "bg-err", denied: "bg-warn" } as const;

async function RecentSecurityEvents({ people, currentUserId }: { people: Record<string, string>; currentUserId?: string }) {
  const result = await tryServerGet<SecurityEventPage>("/api/v1/organization/audit/security-events", { limit: 6 });
  return (
    <Card>
      <CardHeader
        title="Recent security events"
        description="Metadata only. Times in UTC."
        actions={
          <Button asChild variant="ghost" size="sm">
            <Link href="/organization/audit">
              Open audit
              <ChevronRight aria-hidden />
            </Link>
          </Button>
        }
      />
      {!result.ok ? (
        <ApiErrorState error={result.error} retryHref="/organization" what="recent security events" />
      ) : result.data.items.length ? (
        <ul className="divide-y divide-line-subtle">
          {result.data.items.map((event) => {
            const actor = event.actor_user_id ? (event.actor_user_id === currentUserId ? "you" : people[event.actor_user_id]) : undefined;
            return (
              <li key={event.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="grid size-7 flex-none place-items-center rounded-md border border-line bg-panel text-ink-2">
                  <History className="size-3.5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{SECURITY_ACTIONS[event.action] ?? humanize(event.action)}</span>
                  {actor ? <span className="mono block truncate text-2xs! text-ink-3">by {actor}</span> : null}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-ink-3">
                  <span className={`size-1.5 rounded-full ${OUTCOME_TONE[event.outcome]}`} aria-hidden />
                  <span className="sr-only">{OUTCOMES[event.outcome]}, </span>
                  <span className="mono">{formatDateTime(event.occurred_at).replace(" UTC", "")}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={History} title="No security events yet">
          Sign-ins and administrative changes in your organization appear here.
        </EmptyState>
      )}
    </Card>
  );
}

async function Title() {
  const organization = await loadOwnOrganization();
  return <>{organization?.name ?? "Your organization"}</>;
}

export default function OrganizationOverviewPage() {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "Overview" }]}>
      <PageHeader
        title={
          <Suspense fallback="Organization">
            <Title />
          </Suspense>
        }
        description="Members, access and security activity for your organization."
        actions={
          <Button asChild variant="primary">
            <Link href="/organization/members/new">
              <UserPlus aria-hidden />
              Add member
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<TableSkeleton columns={4} rows={4} />}>
        <Figures />
      </Suspense>
    </PageFrame>
  );
}
