import type { ReactNode } from "react";

import { AppShell } from "@/components/app/app-shell";
import { ServiceUnavailable } from "@/components/app/states";
import { loadOwnOrganization, requireSession } from "@/lib/session";

// Every signed-in route is gated on the server session, so there is no static shell to show first.
export const instant = false;

export default async function SignedInLayout({ children }: { children: ReactNode }) {
  const result = await requireSession();
  if ("unavailable" in result) return <ServiceUnavailable />;
  const organization = await loadOwnOrganization();
  return (
    <AppShell session={result.session} serverNow={result.serverNow} organization={organization}>
      {children}
    </AppShell>
  );
}
