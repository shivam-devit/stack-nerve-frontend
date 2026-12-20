import { Fingerprint, History, Lock, UserCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardHeader } from "@/components/app/card";
import { CursorPager } from "@/components/app/cursor-pager";
import { EmptyState } from "@/components/app/empty-state";
import { Metric } from "@/components/app/metric";
import { Notice } from "@/components/app/notice";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/features/members/member-badges";
import { MembersTable } from "@/features/members/members-table";
import { ReissueInitialAdmin } from "@/features/organizations/reissue-initial-admin";
import { ApiError } from "@/lib/api/problem";
import { tryServerGet } from "@/lib/api/server";
import type { MemberPage, OrganizationSummary } from "@/lib/api/types";
import { formatDate, initials } from "@/lib/format";
import { param, uuid, withParams, type SearchParams } from "@/lib/search-params";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Organization" };

const CRUMBS = [{ label: "Platform", href: "/platform" }, { label: "Organizations", href: "/platform/organizations" }];

async function Detail({ params, searchParams }: { params: Promise<{ organizationId: string }>; searchParams: Promise<SearchParams> }) {
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const id = uuid(organizationId);
  if (!id) {
    return (
      <PageFrame crumbs={[...CRUMBS, { label: "Not found" }]}>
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
      <PageFrame crumbs={[...CRUMBS, { label: "Organization" }]}>
        <ApiErrorState error={org.error} retryHref={base} what="this organization" />
      </PageFrame>
    );
  }
  const o = org.data;
  const noAdmin = o.active_admin_count === 0;
  return (
    <PageFrame crumbs={[...CRUMBS, { label: o.name }]}>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <Avatar initials={initials(o.name)} />
            {o.name}
          </span>
        }
        meta={
          <>
            <span className="mono text-ink-3">{o.slug}</span>
            <span className="text-ink-3">Created {formatDate(o.created_at)}</span>
            <Badge tone="neutral">
              <Lock aria-hidden />
              Read-only
            </Badge>
          </>
        }
        actions={
          <Button asChild>
            <Link href={withParams("/platform/audit", { organization: o.id })}>
              <History aria-hidden />
              View this organization&apos;s audit
            </Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric icon={Users} label="Members (not revoked)" value={o.member_count} />
        <Metric
          icon={UserCheck}
          label="Active Organization Admins"
          value={noAdmin ? <span className="text-warn">0</span> : o.active_admin_count}
          hint={noAdmin ? "The initial admin hasn't activated yet" : undefined}
        />
        <Metric icon={Fingerprint} label="Organization ID" value={<span className="mono block truncate text-sm! font-normal" title={o.id}>{o.id}</span>} />
      </div>
      {noAdmin ? (
        <Card className="flex flex-col gap-3 p-4">
          <div>
            <h2 className="text-[15px] font-semibold">Initial Organization Admin not activated</h2>
            <p className="mt-0.5 text-sm text-ink-2">
              If their temporary password was lost or has expired, issue a new one. This is the only account action available to you,
              and only until the organization has an active admin.
            </p>
          </div>
          <div>
            <ReissueInitialAdmin organizationId={o.id} organizationName={o.name} />
          </div>
        </Card>
      ) : null}
      <Card>
        <CardHeader title="Members" description="Usernames, roles and account status, with no actions available to Super Admins." />
        {!users.ok ? (
          <ApiErrorState error={users.error} retryHref={base} what="members" />
        ) : users.data.items.length === 0 ? (
          <EmptyState icon={Users} title="No members">
            This organization has no members to show.
          </EmptyState>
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
      <Notice tone="neutral">
        Members are managed by this organization&apos;s own admins. You can&apos;t change roles, suspend or reset accounts, grant permissions
        or see any customer data.
      </Notice>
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
