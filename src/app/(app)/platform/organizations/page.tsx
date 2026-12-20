import { Building2, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/app/card";
import { CursorPager } from "@/components/app/cursor-pager";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { ApiErrorState } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import { OrganizationsTable } from "@/features/organizations/organizations-table";
import { tryServerGet } from "@/lib/api/server";
import type { OrganizationPage } from "@/lib/api/types";
import { param, withParams, type SearchParams } from "@/lib/search-params";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Organizations" };

async function OrganizationList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const cursor = param(await searchParams, "cursor");
  const result = await tryServerGet<OrganizationPage>("/api/v1/platform/organizations", { limit: 50, cursor });
  if (!result.ok) return <ApiErrorState error={result.error} retryHref="/platform/organizations" what="organizations" />;
  const { items, next_cursor } = result.data;
  if (!items.length) {
    return (
      <EmptyState
        icon={Building2}
        title={cursor ? "No more organizations" : "No organizations yet"}
        action={
          <Button asChild variant="primary" size="sm">
            <Link href={cursor ? "/platform/organizations" : "/platform/organizations/new"}>
              {cursor ? "Back to the first page" : "Create the first organization"}
            </Link>
          </Button>
        }
      >
        {cursor ? "You've reached the end of the list." : "Create an organization to provision its first Organization Admin."}
      </EmptyState>
    );
  }
  return (
    <>
      <OrganizationsTable items={items} />
      <CursorPager
        shown={items.length}
        noun="organizations"
        isFirstPage={!cursor}
        firstHref="/platform/organizations"
        nextHref={next_cursor ? withParams("/platform/organizations", { cursor: next_cursor }) : null}
      />
    </>
  );
}

export default function OrganizationsPage({ searchParams }: PageProps<"/platform/organizations">) {
  return (
    <PageFrame crumbs={[{ label: "Platform", href: "/platform" }, { label: "Organizations" }]}>
      <PageHeader
        title="Organizations"
        description="Every organization on the platform. Member management belongs to each organization's admins."
        actions={
          <Button asChild variant="primary">
            <Link href="/platform/organizations/new">
              <Plus aria-hidden />
              Create organization
            </Link>
          </Button>
        }
      />
      <Card>
        <Suspense fallback={<TableSkeleton columns={5} />}>
          <OrganizationList searchParams={searchParams} />
        </Suspense>
      </Card>
    </PageFrame>
  );
}
