import { Database, History, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecentEvents } from "@/features/audit/recent-events";
import { SessionCard } from "@/features/auth/session-card";
import { tryServerGet } from "@/lib/api/server";
import type { SecurityEventPage } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { loadOwnOrganization, loadSession, ROLE_LABEL } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Organization overview" };

async function OrganizationCard() {
  const [organization, state] = await Promise.all([loadOwnOrganization(), loadSession()]);
  const role = state.kind === "ok" ? ROLE_LABEL[state.session.user.role] : "—";
  return (
    <Card>
      <CardHeader title="Organization" />
      <CardBody>
        {organization ? (
          <dl className="kv">
            <dt>Name</dt>
            <dd>{organization.name}</dd>
            <dt>Identifier</dt>
            <dd className="mono">{organization.slug}</dd>
            <dt>ID</dt>
            <dd className="mono text-ink-3 [overflow-wrap:anywhere]">{organization.id}</dd>
            <dt>Created</dt>
            <dd>{formatDate(organization.created_at)}</dd>
            <dt>Your role</dt>
            <dd>{role}</dd>
          </dl>
        ) : (
          <p className="text-sm text-ink-3">Organization details couldn&apos;t be loaded. Reload the page to try again.</p>
        )}
      </CardBody>
    </Card>
  );
}

async function RecentSecurityEvents() {
  const [events, organization] = await Promise.all([
    tryServerGet<SecurityEventPage>("/api/v1/organization/audit/security-events", { limit: 6 }),
    loadOwnOrganization(),
  ]);
  return (
    <Card>
      <CardHeader
        title="Recent security events"
        actions={
          <>
            {organization ? <Badge tone="neutral">{organization.name} only</Badge> : null}
            <Button asChild variant="ghost" size="sm">
              <Link href="/organization/audit">Open audit</Link>
            </Button>
          </>
        }
      />
      {!events.ok ? (
        <ApiErrorState error={events.error} retryHref="/organization" what="security events" />
      ) : events.data.items.length ? (
        <RecentEvents events={events.data.items} showOrganization={false} />
      ) : (
        <EmptyState icon={History} title="No events yet">
          Sign-ins and administrative changes in your organization will appear here.
        </EmptyState>
      )}
    </Card>
  );
}

function Upcoming({ icon: Icon, title, children }: { icon: typeof Users; title: string; children: string }) {
  return (
    <Card className="flex flex-col gap-2.5 border-dashed bg-panel p-4">
      <div className="flex items-center gap-2.5">
        <span className="grid size-[34px] flex-none place-items-center rounded-[9px] bg-sunken text-ink-3">
          <Icon className="size-4" aria-hidden />
        </span>
        <h2 className="text-[15px] font-semibold text-ink-2">{title}</h2>
        <Badge tone="pending" className="ml-auto">Phase 3</Badge>
      </div>
      <p className="text-sm text-ink-3">{children}</p>
    </Card>
  );
}

export default function OrganizationOverviewPage() {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "Overview" }]}>
      <PageHeader title="Overview" description="Your organization workspace." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Suspense fallback={<Card className="p-4"><div className="skel w-2/3" /></Card>}>
          <OrganizationCard />
        </Suspense>
        <SessionCard />
      </div>
      <Suspense fallback={<Card><TableSkeleton columns={3} rows={4} /></Card>}>
        <RecentSecurityEvents />
      </Suspense>
      <div className="grid gap-4 md:grid-cols-2">
        <Upcoming icon={Users} title="Developers & access">
          Adding developers, assigning permissions and managing IP access arrive with the database features.
        </Upcoming>
        <Upcoming icon={Database} title="Databases">
          Connecting databases, exploring schemas and running governed changes arrive in Phase 3.
        </Upcoming>
      </div>
    </PageFrame>
  );
}
