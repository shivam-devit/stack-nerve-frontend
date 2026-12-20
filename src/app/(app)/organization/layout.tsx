import type { ReactNode } from "react";

import { RoleGate } from "@/components/app/role-gate";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export default function OrganizationLayout({ children }: { children: ReactNode }) {
  return <RoleGate role="ORGANIZATION_ADMIN">{children}</RoleGate>;
}
