import { UserPlus, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/app/card";
import { CursorPager } from "@/components/app/cursor-pager";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Button } from "@/components/ui/button";
import { MembersTable } from "@/features/members/members-table";
import { STATUS, USER_STATUSES } from "@/lib/api/labels";
import { tryServerGet } from "@/lib/api/server";
import type { MemberPage, UserStatus } from "@/lib/api/types";
import { oneOf, param, withParams, type SearchParams } from "@/lib/search-params";
import { loadSession } from "@/lib/session";
import { cn } from "@/lib/utils";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Members" };

async function StatusFilter({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const status = oneOf(param(await searchParams, "status"), USER_STATUSES);
  const options: Array<{ value: UserStatus | undefined; label: string }> = [
    { value: undefined, label: "All" },
    ...USER_STATUSES.map((value) => ({ value, label: STATUS[value].label })),
  ];
  return (
    <nav aria-label="Filter by status" className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
      <div className="inline-flex flex-wrap gap-0.5 rounded-md border border-line bg-sunken p-0.5">
        {options.map((option) => {
          const active = option.value === status;
          return (
            <Link
              key={option.label}
              href={withParams("/organization/members", { status: option.value })}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-[26px] items-center rounded-[6px] px-2.5 text-xs font-[550] whitespace-nowrap no-underline",
                active ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink",
              )}
            >
              {option.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

async function MemberList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const status = oneOf(param(params, "status"), USER_STATUSES);
  const cursor = param(params, "cursor");
  const [result, state] = await Promise.all([
    tryServerGet<MemberPage>("/api/v1/organization/members", { limit: 50, status, cursor }),
    loadSession(),
  ]);
  const first = withParams("/organization/members", { status });
  if (!result.ok) return <ApiErrorState error={result.error} retryHref={first} what="members" />;
  const { items, next_cursor } = result.data;
  if (!items.length) {
    return (
      <EmptyState
        icon={Users}
        title={status ? `No ${STATUS[status].label.toLowerCase()} members` : "No members yet"}
        action={
          status ? (
            <Button asChild size="sm">
              <Link href="/organization/members">Show all members</Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="primary">
              <Link href="/organization/members/new">Add the first member</Link>
            </Button>
          )
        }
      />
    );
  }
  return (
    <>
      <MembersTable items={items} hrefFor={(m) => `/organization/members/${m.id}`} currentUserId={state.kind === "ok" ? state.session.user.id : undefined} />
      <CursorPager shown={items.length} noun="members" isFirstPage={!cursor} firstHref={first} nextHref={next_cursor ? withParams("/organization/members", { status, cursor: next_cursor }) : null} />
    </>
  );
}

export default function MembersPage({ searchParams }: PageProps<"/organization/members">) {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "Members" }]}>
      <PageHeader
        title="Members"
        description="Developers and Organization Admins in your organization. Open a member to change their access."
        actions={
          <Button asChild variant="primary">
            <Link href="/organization/members/new">
              <UserPlus aria-hidden />
              Add member
            </Link>
          </Button>
        }
      />
      <Card>
        <Suspense fallback={<div className="h-[53px] border-b border-line" />}>
          <StatusFilter searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<TableSkeleton columns={6} />}>
          <MemberList searchParams={searchParams} />
        </Suspense>
      </Card>
    </PageFrame>
  );
}
