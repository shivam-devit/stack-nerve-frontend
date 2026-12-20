import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { CreateMemberForm } from "@/features/members/create-member-form";
import { loadSession } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Add member" };

async function Form() {
  const state = await loadSession();
  const canCreateAdmin = state.kind === "ok" && state.session.permissions.includes("organization.admin.promote");
  return <CreateMemberForm canCreateAdmin={canCreateAdmin} />;
}

export default function NewMemberPage() {
  return (
    <PageFrame crumbs={[{ label: "Organization", href: "/organization" }, { label: "Members", href: "/organization/members" }, { label: "Add member" }]}>
      <PageHeader title="Add member" description="Creates the account and a one-time temporary password. Required fields are marked *." />
      <Suspense>
        <Form />
      </Suspense>
    </PageFrame>
  );
}
