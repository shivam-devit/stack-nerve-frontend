import type { ReactNode } from "react";

import { RoleGate } from "@/components/app/role-gate";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <RoleGate role="DEVELOPER">{children}</RoleGate>;
}
