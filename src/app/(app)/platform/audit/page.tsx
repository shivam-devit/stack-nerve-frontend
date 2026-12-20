import type { Metadata } from "next";

import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { AuditView } from "@/features/audit/audit-view";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Platform audit" };

export default function PlatformAuditPage({ searchParams }: PageProps<"/platform/audit">) {
  return (
    <PageFrame crumbs={[{ label: "Platform", href: "/platform" }, { label: "Platform Audit" }]}>
      <PageHeader title="Platform Audit" description="Security, administration and database activity metadata across all organizations. Read-only." />
      <AuditView scope="platform" basePath="/platform/audit" searchParams={searchParams} />
    </PageFrame>
  );
}
