import type { Metadata } from "next";

import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { AuditView } from "@/features/audit/audit-view";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Security audit" };

export default function OrganizationAuditPage({ searchParams }: PageProps<"/organization/audit">) {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "Security Audit" }]}>
      <PageHeader title="Security Audit" description="Security, administration and database activity in your organization only. Metadata, never data." />
      <AuditView scope="organization" basePath="/organization/audit" searchParams={searchParams} />
    </PageFrame>
  );
}
