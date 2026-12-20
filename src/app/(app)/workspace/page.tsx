import { Lock } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Card } from "@/components/app/card";
import { Notice } from "@/components/app/notice";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { MODULES } from "@/features/access/modules";
import { loadOwnOrganization, loadSession } from "@/lib/session";
import { cn } from "@/lib/utils";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Overview" };

async function Welcome() {
  const [state, organization] = await Promise.all([loadSession(), loadOwnOrganization()]);
  if (state.kind !== "ok") return null;
  const granted = new Set(state.session.permissions);
  return (
    <>
      <PageHeader
        title={`Welcome, ${state.session.user.display_name}`}
        description={`Here's what you can use in ${organization?.name ?? "your organization"}. Your Organization Admins manage these grants.`}
      />
      <Notice tone="info">
        <span className="text-current">Database tools (schemas, queries, data changes) arrive in later phases. These cards show what you&apos;ll have access to.</span>
      </Notice>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {MODULES.map(({ permission, title, description, icon: Icon }) => {
          const on = granted.has(permission);
          return (
            <li key={permission}>
              <Card className={cn("flex h-full flex-col gap-2.5 p-4", !on && "border-dashed bg-panel")}>
                <div className="flex items-center gap-2.5">
                  <span className={cn("grid size-[34px] flex-none place-items-center rounded-[9px]", on ? "bg-brand-subtle text-brand-text" : "bg-sunken text-ink-3")}>
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h2 className={cn("text-sm", !on && "text-ink-2")}>{title}</h2>
                    <p className="text-xs text-ink-3">{description}</p>
                  </div>
                </div>
                {on ? (
                  <Badge tone="ok" className="self-start">Granted · arrives in a later phase</Badge>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-ink-3">
                    <Lock className="size-3" aria-hidden />
                    Not assigned · ask an Organization Admin
                  </span>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function WorkspacePage() {
  return (
    <PageFrame crumbs={[{ label: "Workspace", href: "/workspace" }, { label: "Overview" }]}>
      <Suspense fallback={<div className="skel h-6! w-72" />}>
        <Welcome />
      </Suspense>
    </PageFrame>
  );
}
