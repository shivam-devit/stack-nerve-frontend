import { Check } from "lucide-react";

import { Card, CardHeader } from "@/components/app/card";
import { Badge } from "@/components/ui/badge";
import { BUNDLES, PERMISSIONS } from "@/lib/api/labels";
import type { PermissionCatalog as Catalog } from "@/lib/api/types";
import { ROLE_LABEL } from "@/lib/session";

/** Read-only view of the fixed roles and bundles, exactly as the API catalogue defines them. */
export function PermissionCatalog({ catalog }: { catalog: Catalog }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-3">
        {catalog.roles.map((role) => (
          <Card key={role.role}>
            <CardHeader title={ROLE_LABEL[role.role]} actions={<Badge tone="neutral">Fixed role</Badge>} />
            <ul className="flex flex-col gap-1.5 p-4 text-sm">
              {role.permissions.map((permission) => (
                <li key={permission} className="flex items-start gap-2 text-ink-2">
                  <Check className="mt-0.5 size-3.5 flex-none text-ok" aria-hidden />
                  <span>
                    {PERMISSIONS[permission]}
                    <span className="mono block text-2xs! text-ink-3">{permission}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader title="Permission bundles" description="What each bundle grants when assigned to a member." />
        <div className="grid gap-px bg-line-subtle sm:grid-cols-2 xl:grid-cols-4">
          {catalog.bundles.map((bundle) => (
            <div key={bundle.bundle} className="bg-surface p-4">
              <p className="flex items-center gap-2 font-semibold">
                {BUNDLES[bundle.bundle].label}
                {bundle.bundle === "PRODUCTION_WRITE" ? <Badge tone="err">PROD</Badge> : null}
              </p>
              <p className="mt-0.5 text-xs text-ink-3">{BUNDLES[bundle.bundle].description}</p>
              <ul className="mt-3 flex flex-col gap-1 text-sm">
                {bundle.permissions.map((permission) => (
                  <li key={permission} className="mono text-xs! text-ink-2">{permission}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
