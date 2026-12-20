import type { ReactNode } from "react";

import { RoleGate } from "@/components/app/role-gate";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export default function PlatformLayout({ children }: { children: ReactNode }) {
  return <RoleGate role="PLATFORM_SUPER_ADMIN">{children}</RoleGate>;
}
