import { Settings } from "lucide-react";
import type { Metadata } from "next";

import { Card } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { PolicyCard } from "@/components/app/policy-card";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Platform settings" };

export default function PlatformSettingsPage() {
  return (
    <PageFrame crumbs={[{ label: "Platform", href: "/platform" }, { label: "Settings" }]}>
      <PageHeader title="Platform settings" description="Platform-wide configuration." />
      <Card>
        <EmptyState icon={Settings} title="No configurable settings yet">
          Platform settings appear here once the API contract defines them.
        </EmptyState>
      </Card>
      <PolicyCard title="Security policy" description="Fixed for every organization in this phase." />
    </PageFrame>
  );
}
