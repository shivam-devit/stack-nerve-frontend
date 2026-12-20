import { Building2, Check, History, Plus, ShieldAlert, UserX, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { Metric } from "@/components/app/metric";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecentEvents } from "@/features/audit/recent-events";
import { OrganizationsTable } from "@/features/organizations/organizations-table";
import { tryServerGet } from "@/lib/api/server";
import type { OrganizationPage, SecurityEventPage } from "@/lib/api/types";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Platform overview" };

const EVENT_SAMPLE = 20;

const BOUNDARIES = [
  { allowed: true, text: "Create organizations and their first Organization Admin" },
  { allowed: true, text: "Issue a new temporary password to an initial admin who hasn't activated yet" },
  { allowed: true, text: "View organizations and their members (read-only)" },
  { allowed: true, text: "View audit metadata across all organizations" },
  { allowed: false, text: "Manage, promote, suspend or reset organization users" },
  { allowed: false, text: "Grant database permissions or see credentials" },
  { allowed: false, text: "See customer records, SQL, parameters or results" },
  { allowed: false, text: "Impersonate customer users" },
];

async function Overview() {
  // Two independent requests, in parallel: newest organizations and the newest security events.
  const [orgs, events] = await Promise.all([
    tryServerGet<OrganizationPage>("/api/v1/platform/organizations", { limit: 5 }),
    tryServerGet<SecurityEventPage>("/api/v1/platform/audit/security-events", { limit: EVENT_SAMPLE }),
  ]);
  const waiting = orgs.ok ? orgs.data.items.filter((org) => org.active_admin_count === 0) : [];
  const failed = events.ok ? events.data.items.filter((event) => event.outcome !== "success").length : null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric
          icon={Building2}
          label="Newest organizations"
          value={orgs.ok ? orgs.data.items.length : "—"}
          hint={orgs.ok && orgs.data.next_cursor ? "Showing the 5 newest; more exist" : "All organizations on the platform"}
        />
        <Metric
          icon={UserX}
          label="Waiting for an active Organization Admin"
          value={orgs.ok ? (waiting.length ? <span className="text-warn">{waiting.length}</span> : 0) : "—"}
          hint={waiting.length ? waiting.map((org) => org.name).join(", ") : "Among the newest organizations"}
        />
        <Metric
          icon={ShieldAlert}
          label="Failed or denied events"
          value={failed === null ? "—" : failed ? <span className="text-err">{failed}</span> : 0}
          hint={events.ok ? `In the latest ${events.data.items.length} security events` : undefined}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Newest organizations"
            actions={
              <Button asChild variant="ghost" size="sm">
                <Link href="/platform/organizations">View all</Link>
              </Button>
            }
          />
          {!orgs.ok ? (
            <ApiErrorState error={orgs.error} retryHref="/platform" what="organizations" />
          ) : orgs.data.items.length ? (
            <OrganizationsTable items={orgs.data.items} compact />
          ) : (
            <EmptyState
              icon={Building2}
              title="No organizations yet"
              action={
                <Button asChild variant="primary" size="sm">
                  <Link href="/platform/organizations/new">Create the first organization</Link>
                </Button>
              }
            >
              Each organization gets its own Organization Admin, members and audit history.
            </EmptyState>
          )}
        </Card>
        <Card>
          <CardHeader
            title="Latest security events"
            actions={
              <>
                <Badge tone="platform">All organizations</Badge>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/platform/audit">Open audit</Link>
                </Button>
              </>
            }
          />
          {!events.ok ? (
            <ApiErrorState error={events.error} retryHref="/platform" what="security events" />
          ) : events.data.items.length ? (
            <RecentEvents events={events.data.items.slice(0, 6)} showOrganization />
          ) : (
            <EmptyState icon={History} title="No events yet">
              Sign-ins and administrative changes will appear here.
            </EmptyState>
          )}
        </Card>
      </div>
    </>
  );
}

function Boundaries() {
  return (
    <Card>
      <CardHeader title="Your boundaries as Platform Super Admin" />
      <CardBody className="grid gap-6 md:grid-cols-2">
        {[true, false].map((allowed) => (
          <div key={String(allowed)} className="flex flex-col gap-2.5">
            <h3 className="eyebrow">{allowed ? "You can" : "You can't"}</h3>
            <ul className="flex flex-col gap-1.5 text-sm">
              {BOUNDARIES.filter((item) => item.allowed === allowed).map((item) => (
                <li key={item.text} className={allowed ? "flex items-start gap-2 text-ink-2" : "flex items-start gap-2 text-ink-3"}>
                  {allowed ? (
                    <Check className="mt-0.5 size-3.5 flex-none text-ok" aria-hidden />
                  ) : (
                    <X className="mt-0.5 size-3.5 flex-none text-err" aria-hidden />
                  )}
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </CardBody>
    </Card>
  );
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <Card key={key} className="flex flex-col gap-3 p-4">
            <div className="skel w-24" />
            <div className="skel h-6! w-14" />
          </Card>
        ))}
      </div>
      <Card>
        <TableSkeleton columns={3} rows={5} />
      </Card>
    </div>
  );
}

export default function PlatformOverviewPage() {
  return (
    <PageFrame crumbs={[{ label: "Platform", href: "/platform" }, { label: "Overview" }]}>
      <PageHeader
        title="Platform overview"
        description="Customer organizations, their administrators and platform-wide security events."
        actions={
          <Button asChild variant="primary">
            <Link href="/platform/organizations/new">
              <Plus aria-hidden />
              Create organization
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview />
      </Suspense>
      <Boundaries />
    </PageFrame>
  );
}
