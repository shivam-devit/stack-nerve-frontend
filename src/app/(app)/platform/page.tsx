import { Building2, Check, Plus, ShieldCheck, UserCheck, Users, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { Metric } from "@/components/app/metric";
import { Notice } from "@/components/app/notice";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrganizationsTable } from "@/features/organizations/organizations-table";
import { tryServerGet } from "@/lib/api/server";
import type { OrganizationPage } from "@/lib/api/types";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Platform overview" };

const BOUNDARIES = [
  { allowed: true, text: "Create organizations and their first Organization Admin" },
  { allowed: true, text: "View organizations and members (read-only)" },
  { allowed: true, text: "View audit metadata across organizations" },
  { allowed: false, text: "Manage, promote, suspend or reset organization users" },
  { allowed: false, text: "Grant database permissions or see credentials" },
  { allowed: false, text: "See customer records, SQL, parameters or results" },
  { allowed: false, text: "Impersonate customer users" },
];

async function PlatformFigures() {
  const result = await tryServerGet<OrganizationPage>("/api/v1/platform/organizations", { limit: 100 });
  if (!result.ok) {
    return (
      <Card>
        <ApiErrorState error={result.error} retryHref="/platform" what="organizations" />
      </Card>
    );
  }
  const { items, next_cursor: more } = result.data;
  const sum = (pick: (o: (typeof items)[number]) => number) => items.reduce((total, org) => total + pick(org), 0);
  const withoutAdmin = items.filter((org) => org.active_admin_count === 0).length;
  const recent = [...items].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);
  const scope = more ? "Across the first 100 organizations" : undefined;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={Building2} label="Organizations" value={more ? "100+" : items.length} />
        <Metric icon={Users} label="Members" value={sum((o) => o.member_count)} hint={scope ?? "Excludes revoked members"} />
        <Metric icon={UserCheck} label="Active Organization Admins" value={sum((o) => o.active_admin_count)} hint={scope} />
        <Metric
          icon={ShieldCheck}
          label="Without an active admin"
          value={withoutAdmin === 0 ? 0 : <span className="text-warn">{withoutAdmin}</span>}
          hint="Their admin hasn't activated yet"
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader
            title="Recent organizations"
            actions={
              <Button asChild variant="ghost" size="sm">
                <Link href="/platform/organizations">View all</Link>
              </Button>
            }
          />
          {recent.length ? (
            <OrganizationsTable items={recent} compact />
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
        <Boundaries />
      </div>
    </>
  );
}

function Boundaries() {
  return (
    <Card>
      <CardHeader title="Your boundaries" actions={<Badge tone="platform">Platform</Badge>} />
      <CardBody>
        <ul className="flex flex-col gap-1.5 text-sm">
          {BOUNDARIES.map((item) => (
            <li key={item.text} className="flex items-start gap-2 text-ink-2">
              {item.allowed ? (
                <Check className="mt-0.5 size-3.5 flex-none text-ok" aria-label="Allowed" />
              ) : (
                <X className="mt-0.5 size-3.5 flex-none text-err" aria-label="Not allowed" />
              )}
              {item.text}
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}

function FiguresSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
      {[0, 1, 2, 3].map((key) => (
        <Card key={key} className="flex flex-col gap-3 p-4">
          <div className="skel w-24" />
          <div className="skel h-6! w-14" />
        </Card>
      ))}
    </div>
  );
}

export default function PlatformOverviewPage() {
  return (
    <PageFrame crumbs={[{ label: "Platform", href: "/platform" }, { label: "Overview" }]}>
      <PageHeader
        title="Platform overview"
        description="Organizations on StackNerve and their administrators. Figures come straight from the platform API."
        actions={
          <Button asChild variant="primary">
            <Link href="/platform/organizations/new">
              <Plus aria-hidden />
              Create organization
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<FiguresSkeleton />}>
        <PlatformFigures />
      </Suspense>
      <Notice tone="neutral">
        Organization status (active, suspended) and platform health aren&apos;t in the API contract yet, so they aren&apos;t shown.
      </Notice>
    </PageFrame>
  );
}
