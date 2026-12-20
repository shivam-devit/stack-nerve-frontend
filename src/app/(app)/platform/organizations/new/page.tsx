import type { Metadata } from "next";

import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { CreateOrganizationForm } from "@/features/organizations/create-organization-form";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Create organization" };

export default function NewOrganizationPage() {
  return (
    <PageFrame
      crumbs={[{ label: "Platform", href: "/platform" }, { label: "Organizations", href: "/platform/organizations" }, { label: "Create organization" }]}
    >
      <PageHeader title="Create organization" description="Creates the organization and provisions its first Organization Admin. All fields are required." />
      <CreateOrganizationForm />
    </PageFrame>
  );
}
