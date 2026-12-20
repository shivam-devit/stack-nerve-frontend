import { KeyRound } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Card } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { GrantEditor } from "@/features/access/grant-editor";
import { MemberPicker } from "@/features/access/member-picker";
import { PermissionCatalog } from "@/features/access/permission-catalog";
import { SectionTabs } from "@/features/access/section-tabs";
import { tryServerGet } from "@/lib/api/server";
import type { GrantList, MemberPage, PermissionCatalog as Catalog } from "@/lib/api/types";
import { param, uuid, type SearchParams } from "@/lib/search-params";
import { loadSession } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Roles & Permissions" };

async function Content({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const catalogView = param(params, "view") === "catalog";
  const tabs = (
    <SectionTabs
      label="Permissions views"
      items={[
        { href: "/organization/permissions", label: "Developer permissions", active: !catalogView },
        { href: "/organization/permissions?view=catalog", label: "Roles & bundles", active: catalogView },
      ]}
    />
  );

  if (catalogView) {
    const catalog = await tryServerGet<Catalog>("/api/v1/authorization/catalog");
    return (
      <>
        {tabs}
        {catalog.ok ? <PermissionCatalog catalog={catalog.data} /> : <Card><ApiErrorState error={catalog.error} retryHref="/organization/permissions?view=catalog" what="the permission catalogue" /></Card>}
      </>
    );
  }

  const [members, state] = await Promise.all([tryServerGet<MemberPage>("/api/v1/organization/members", { limit: 100 }), loadSession()]);
  if (!members.ok) {
    return (
      <>
        {tabs}
        <Card><ApiErrorState error={members.error} retryHref="/organization/permissions" what="members" /></Card>
      </>
    );
  }
  const developers = members.data.items.filter((m) => m.role === "DEVELOPER" && m.status !== "revoked");
  const selected = developers.find((m) => m.id === uuid(param(params, "member"))) ?? developers[0];
  const grants = selected ? await tryServerGet<GrantList>(`/api/v1/organization/members/${selected.id}/grants`) : null;
  const canManage = state.kind === "ok" && state.session.permissions.includes("organization.permissions.manage");

  return (
    <>
      {tabs}
      <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">
        <MemberPicker
          title="Developers"
          members={developers}
          selectedId={selected?.id}
          hrefFor={(m) => `/organization/permissions?member=${m.id}`}
          emptyText="No developers yet. Add one from Members."
        />
        {!selected ? (
          <Card>
            <EmptyState icon={KeyRound} title="No developers to configure">Add a developer, then grant them bundles here.</EmptyState>
          </Card>
        ) : grants && !grants.ok ? (
          <Card><ApiErrorState error={grants.error} retryHref={`/organization/permissions?member=${selected.id}`} what="permissions" /></Card>
        ) : (
          <GrantEditor key={selected.id} member={selected} grants={grants?.ok ? grants.data.items : []} canManage={canManage} />
        )}
      </div>
    </>
  );
}

export default function PermissionsPage({ searchParams }: PageProps<"/organization/permissions">) {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "Roles & Permissions" }]}>
      <PageHeader title="Roles & Permissions" description="Grant fixed permission bundles to developers. Production write access is granted separately." />
      <Suspense fallback={<TableSkeleton columns={3} rows={5} />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}
