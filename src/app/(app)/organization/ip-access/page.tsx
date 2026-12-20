import { Globe } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Card } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { IpAllowlistEditor } from "@/features/access/ip-allowlist-editor";
import { MemberPicker } from "@/features/access/member-picker";
import { tryServerGet } from "@/lib/api/server";
import type { IpAllowlist, MemberPage } from "@/lib/api/types";
import { param, uuid, type SearchParams } from "@/lib/search-params";
import { loadSession } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "IP Access" };

async function Content({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const [members, state] = await Promise.all([tryServerGet<MemberPage>("/api/v1/organization/members", { limit: 100 }), loadSession()]);
  if (!members.ok) return <Card><ApiErrorState error={members.error} retryHref="/organization/ip-access" what="members" /></Card>;
  const eligible = members.data.items.filter((m) => m.status !== "revoked");
  const selected = eligible.find((m) => m.id === uuid(param(params, "member"))) ?? eligible[0];
  const allowlist = selected ? await tryServerGet<IpAllowlist>(`/api/v1/organization/members/${selected.id}/ip-allowlist`) : null;
  const canManage = state.kind === "ok" && state.session.permissions.includes("organization.users.manage");

  return (
    <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">
      <MemberPicker title="Members" members={eligible} selectedId={selected?.id} hrefFor={(m) => `/organization/ip-access?member=${m.id}`} emptyText="No members yet." />
      {!selected ? (
        <Card><EmptyState icon={Globe} title="No members to configure" /></Card>
      ) : allowlist && !allowlist.ok ? (
        <Card><ApiErrorState error={allowlist.error} retryHref={`/organization/ip-access?member=${selected.id}`} what="the IP allowlist" /></Card>
      ) : (
        <IpAllowlistEditor key={selected.id} member={selected} saved={allowlist?.ok ? allowlist.data.entries : []} canManage={canManage} />
      )}
    </div>
  );
}

export default function IpAccessPage({ searchParams }: PageProps<"/organization/ip-access">) {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "IP Access" }]}>
      <PageHeader title="IP Access" description="Limit where each member can use StackNerve from. An empty allowlist means no restriction." />
      <Suspense fallback={<TableSkeleton columns={3} rows={5} />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}
