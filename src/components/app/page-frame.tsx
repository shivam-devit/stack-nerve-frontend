import { Building2, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { loadOwnOrganization, loadSession, ROLE_LABEL } from "@/lib/session";

import { Breadcrumbs, type Crumb } from "./page-header";
import { NavToggle } from "./sidebar-nav";

/** Top bar, scope strip and content column shared by every signed-in page. */
export async function PageFrame({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  const [state, organization] = await Promise.all([loadSession(), loadOwnOrganization()]);
  const role = state.kind === "ok" ? state.session.user.role : null;
  // The first crumb names the scope: the organization itself, or the platform.
  const scopeLabel = role === "PLATFORM_SUPER_ADMIN" ? "Platform" : (organization?.name ?? null);
  const items = crumbs.map((crumb, index) =>
    index === 0 && scopeLabel && ["Organization", "Workspace", "Home", "Platform"].includes(crumb.label) ? { ...crumb, label: scopeLabel } : crumb,
  );

  return (
    <>
      <header className="flex min-h-[54px] flex-wrap items-center gap-2.5 border-b border-line px-3 py-2 sm:px-5">
        <NavToggle mode="open" />
        <Breadcrumbs items={items} />
        {role ? (
          <div className="ml-auto">
            {role === "PLATFORM_SUPER_ADMIN" ? (
              <Badge tone="platform">{ROLE_LABEL[role]}</Badge>
            ) : (
              <Badge tone="info">
                <ShieldCheck aria-hidden />
                {ROLE_LABEL[role]}
              </Badge>
            )}
          </div>
        ) : null}
      </header>
      {role === "PLATFORM_SUPER_ADMIN" ? (
        <div className="flex items-center gap-2 border-b border-line bg-[color-mix(in_srgb,var(--plat)_6%,var(--surface))] px-3.5 py-2 text-xs text-ink-2 sm:px-5">
          <ShieldCheck className="size-3.5 flex-none" aria-hidden />
          <span>
            <b className="text-ink">Platform scope.</b> You see organization and audit metadata only. No customer data, credentials, SQL or
            impersonation.
          </span>
        </div>
      ) : role === "ORGANIZATION_ADMIN" ? (
        <div className="flex items-center gap-2 border-b border-line bg-panel px-3.5 py-2 text-xs text-ink-2 sm:px-5">
          <Building2 className="size-3.5 flex-none" aria-hidden />
          <span>
            <b className="text-ink">{organization?.name ?? "Your organization"}</b> · You manage this organization only.
          </span>
        </div>
      ) : null}
      <main id="main" tabIndex={-1} className="flex w-full max-w-[1280px] flex-col gap-5 px-3.5 pt-4 pb-8 outline-none sm:px-6 sm:pt-6 sm:pb-10">
        {children}
      </main>
    </>
  );
}
