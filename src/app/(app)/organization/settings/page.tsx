import { Lock } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { PolicyCard } from "@/components/app/policy-card";
import { ApiErrorState } from "@/components/app/states";
import { Badge } from "@/components/ui/badge";
import { tryServerGet } from "@/lib/api/server";
import type { Organization } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Settings" };

async function Profile() {
  const result = await tryServerGet<Organization>("/api/v1/organization");
  if (!result.ok) return <ApiErrorState error={result.error} retryHref="/organization/settings" what="the organization profile" />;
  const o = result.data;
  return (
    <CardBody>
      <dl className="kv">
        <dt>Name</dt>
        <dd>{o.name}</dd>
        <dt>Slug</dt>
        <dd className="mono">{o.slug}</dd>
        <dt>Created</dt>
        <dd>{formatDateTime(o.created_at)}</dd>
      </dl>
      <p className="mt-2.5 text-xs text-ink-3">The API doesn&apos;t offer profile editing yet.</p>
    </CardBody>
  );
}

export default function OrganizationSettingsPage() {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "Settings" }]}>
      <PageHeader title="Settings" description="Organization profile and the security policy that applies to it." />
      <Card>
        <CardHeader title="Organization profile" actions={<Badge tone="neutral"><Lock aria-hidden />Read-only</Badge>} />
        <Suspense fallback={<div className="flex flex-col gap-3 p-4"><div className="skel w-1/2" /><div className="skel w-1/3" /></div>}>
          <Profile />
        </Suspense>
      </Card>
      <PolicyCard title="Security policy" description="Set by the platform. Organization Admins can't change it." />
    </PageFrame>
  );
}
