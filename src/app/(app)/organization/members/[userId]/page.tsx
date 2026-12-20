import { Check, Globe, KeyRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { Notice } from "@/components/app/notice";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, RoleBadge, StatusBadge } from "@/features/members/member-badges";
import { MemberActions } from "@/features/members/member-actions";
import { BUNDLES } from "@/lib/api/labels";
import { ApiError } from "@/lib/api/problem";
import { tryServerGet } from "@/lib/api/server";
import type { GrantList, IpAllowlist, Member } from "@/lib/api/types";
import { formatDateTime, initials } from "@/lib/format";
import { uuid } from "@/lib/search-params";
import { loadSession, ROLE_LABEL } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Member" };

const crumbs = [
  { label: "Organization", href: "/organization" },
  { label: "Members", href: "/organization/members" },
];

async function MemberDetail({ params }: { params: Promise<{ userId: string }> }) {
  const id = uuid((await params).userId);
  if (!id) {
    return (
      <PageFrame crumbs={[...crumbs, { label: "Not found" }]}>
        <ApiErrorState error={new ApiError(404, "not_found", "Not found")} />
      </PageFrame>
    );
  }
  const base = `/api/v1/organization/members/${id}`;
  const [member, grants, allowlist, state] = await Promise.all([
    tryServerGet<Member>(base),
    tryServerGet<GrantList>(`${base}/grants`),
    tryServerGet<IpAllowlist>(`${base}/ip-allowlist`),
    loadSession(),
  ]);
  if (!member.ok) {
    return (
      <PageFrame crumbs={[...crumbs, { label: "Member" }]}>
        <ApiErrorState error={member.error} retryHref={`/organization/members/${id}`} what="this member" />
      </PageFrame>
    );
  }
  const m = member.data;
  const permissions = state.kind === "ok" ? state.session.permissions : [];
  const isMe = state.kind === "ok" && state.session.user.id === m.id;

  return (
    <PageFrame crumbs={[...crumbs, { label: m.display_name }]}>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <Avatar initials={initials(m.display_name)} size="lg" />
            <span className="min-w-0">
              {m.display_name}
              <span className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-normal">
                <span className="mono text-ink-2">{m.username}</span>
                {isMe ? <span className="rounded-full bg-panel px-1.5 text-2xs font-semibold text-ink-3">You</span> : null}
                <RoleBadge role={m.role} />
                <StatusBadge status={m.status} />
              </span>
            </span>
          </span>
        }
        actions={
          <>
            {m.status !== "revoked" ? (
              <>
                <Button asChild>
                  <Link href={`/organization/permissions?member=${m.id}`}>
                    <KeyRound aria-hidden />
                    Permissions
                  </Link>
                </Button>
                <Button asChild>
                  <Link href={`/organization/ip-access?member=${m.id}`}>
                    <Globe aria-hidden />
                    IP access
                  </Link>
                </Button>
              </>
            ) : null}
            <MemberActions
            member={m}
            canManage={permissions.includes("organization.users.manage")}
            canPromote={permissions.includes("organization.admin.promote")}
            />
          </>
        }
      />
      {m.status === "revoked" ? (
        <Notice tone="neutral" title="This account is revoked">
          It can&apos;t sign in again. Its history stays in the security audit.
        </Notice>
      ) : null}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Details" />
          <CardBody>
            <dl className="kv">
              <dt>Username</dt>
              <dd className="mono">{m.username}</dd>
              <dt>Display name</dt>
              <dd>{m.display_name}</dd>
              <dt>Role</dt>
              <dd>{ROLE_LABEL[m.role]}</dd>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={m.status} />
              </dd>
              <dt>Two-step verification</dt>
              <dd>
                {m.mfa_enrolled ? (
                  <Badge tone="ok">
                    <Check aria-hidden />
                    Enrolled
                  </Badge>
                ) : (
                  <Badge tone="neutral">Not set up yet</Badge>
                )}
              </dd>
              <dt>Created</dt>
              <dd>{formatDateTime(m.created_at)}</dd>
              <dt>Activated</dt>
              <dd>{formatDateTime(m.activated_at)}</dd>
              <dt>Password</dt>
              <dd className="text-ink-2">Set by the member. Admins can&apos;t view or retrieve it.</dd>
            </dl>
          </CardBody>
        </Card>
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader
              title="Permissions"
              description="Fixed bundles granted to this member."
              actions={
                m.status !== "revoked" ? (
                  <Button asChild size="sm">
                    <Link href={`/organization/permissions?member=${m.id}`}>
                      <KeyRound aria-hidden />
                      Manage
                    </Link>
                  </Button>
                ) : null
              }
            />
            <CardBody>
              {!grants.ok ? (
                <ApiErrorState error={grants.error} what="permissions" />
              ) : grants.data.items.length ? (
                <ul className="flex flex-wrap gap-1.5">
                  {grants.data.items.map((grant) => (
                    <li key={grant.id}>
                      <Badge tone={grant.bundle === "PRODUCTION_WRITE" ? "err" : "info"}>
                        {BUNDLES[grant.bundle].label} · {grant.scope.type}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-3">
                  {m.role === "ORGANIZATION_ADMIN" ? "No bundles. Organization Admin rights come from the role." : "No bundles granted."}
                </p>
              )}
            </CardBody>
          </Card>
          <Card>
            <CardHeader
              title="IP access"
              description="Where this member may sign in from."
              actions={
                m.status !== "revoked" ? (
                  <Button asChild size="sm">
                    <Link href={`/organization/ip-access?member=${m.id}`}>
                      <Globe aria-hidden />
                      Manage
                    </Link>
                  </Button>
                ) : null
              }
            />
            <CardBody>
              {!allowlist.ok ? (
                <ApiErrorState error={allowlist.error} what="the IP allowlist" />
              ) : allowlist.data.entries.length ? (
                <ul className="flex flex-wrap gap-1.5">
                  {allowlist.data.entries.map((entry) => (
                    <li key={entry} className="mono rounded-xs border border-line bg-panel px-2 py-0.5">
                      {entry}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-3">No allowlist: sign-in is allowed from any network.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}

export default function MemberPage({ params }: PageProps<"/organization/members/[userId]">) {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <TableSkeleton columns={3} rows={6} />
        </div>
      }
    >
      <MemberDetail params={params} />
    </Suspense>
  );
}
