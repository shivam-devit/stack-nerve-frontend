import { Lock, Users } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { CursorPager } from "@/components/app/cursor-pager";
import { EmptyState } from "@/components/app/empty-state";
import { Notice } from "@/components/app/notice";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { MembersTable } from "@/features/members/members-table";
import { ApiError } from "@/lib/api/problem";
import { tryServerGet } from "@/lib/api/server";
import type { MemberPage, OrganizationSummary } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import { param, uuid, withParams, type SearchParams } from "@/lib/search-params";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Organization" };

async function Detail({ params, searchParams }: { params: Promise<{ organizationId: string }>; searchParams: Promise<SearchParams> }) {
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const id = uuid(organizationId);
  const crumbs = [{ label: "Platform", href: "/platform" }, { label: "Organizations", href: "/platform/organizations" }];
  if (!id) {
    return (
      <PageFrame crumbs={[...crumbs, { label: "Not found" }]}>
        <ApiErrorState error={new ApiError(404, "not_found", "Not found")} />
      </PageFrame>
    );
  }
  const cursor = param(query, "cursor");
  const base = `/platform/organizations/${id}`;
  const [org, users] = await Promise.all([
    tryServerGet<OrganizationSummary>(`/api/v1/platform/organizations/${id}`),
    tryServerGet<MemberPage>(`/api/v1/platform/organizations/${id}/users`, { limit: 50, cursor }),
  ]);
  if (!org.ok) {
    return (
      <PageFrame crumbs={[...crumbs, { label: "Organization" }]}>
        <ApiErrorState error={org.error} retryHref={base} what="this organization" />
      </PageFrame>
    );
  }
  const o = org.data;
  return (
    <PageFrame crumbs={[...crumbs, { label: o.name }]}>
      <PageHeader title={o.name} meta={<span className="mono text-ink-3">{o.slug}</span>} description="Organization metadata and members. Read-only for Platform Super Admins." />
      <Notice tone="neutral" title="Read-only view">
        Members are managed by this organization&apos;s admins. You can&apos;t change roles, suspend or reset accounts, grant permissions or see
        any customer data.
      </Notice>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader title="Organization" actions={<Badge tone="neutral"><Lock aria-hidden />Read-only</Badge>} />
          <CardBody>
            <dl className="kv">
              <dt>Name</dt>
              <dd>{o.name}</dd>
              <dt>Slug</dt>
              <dd className="mono">{o.slug}</dd>
              <dt>Members</dt>
              <dd className="tabular-nums">{o.member_count} (excluding revoked)</dd>
              <dt>Active admins</dt>
              <dd className="tabular-nums">{o.active_admin_count === 0 ? <span className="font-semibold text-warn">0 · admin not yet active</span> : o.active_admin_count}</dd>
              <dt>Created</dt>
              <dd>{formatDateTime(o.created_at)}</dd>
              <dt>ID</dt>
              <dd className="mono text-ink-3">{o.id}</dd>
            </dl>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Members" description="Usernames, roles and account status only." />
          {!users.ok ? (
            <ApiErrorState error={users.error} retryHref={base} what="members" />
          ) : users.data.items.length === 0 ? (
            <EmptyState icon={Users} title="No members">This organization has no members to show.</EmptyState>
          ) : (
            <>
              <MembersTable items={users.data.items} />
              <CursorPager
                shown={users.data.items.length}
                noun="members"
                isFirstPage={!cursor}
                firstHref={base}
                nextHref={users.data.next_cursor ? withParams(base, { cursor: users.data.next_cursor }) : null}
              />
            </>
          )}
        </Card>
      </div>
    </PageFrame>
  );
}

export default function OrganizationDetailPage({ params, searchParams }: PageProps<"/platform/organizations/[organizationId]">) {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <TableSkeleton columns={4} rows={5} />
        </div>
      }
    >
      <Detail params={params} searchParams={searchParams} />
    </Suspense>
  );
}
