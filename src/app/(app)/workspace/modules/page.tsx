import { Check, Lock } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Card, CardHeader } from "@/components/app/card";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODULES } from "@/features/access/modules";
import { loadSession } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Assigned modules" };

async function Modules() {
  const state = await loadSession();
  const granted = new Set(state.kind === "ok" ? state.session.permissions : []);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Module</TableHead>
          <TableHead>Permission</TableHead>
          <TableHead>Whole organization</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {MODULES.map(({ permission, title, icon: Icon }) => (
          <TableRow key={permission}>
            <TableCell>
              <span className="flex items-center gap-2 font-semibold"><Icon className="size-4" aria-hidden />{title}</span>
            </TableCell>
            <TableCell className="mono text-ink-3">{permission}</TableCell>
            <TableCell>
              {granted.has(permission) ? (
                <span className="inline-flex items-center gap-1.5 font-[550] text-ok"><Check className="size-3.5" aria-hidden />Granted</span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-ink-3"><Lock className="size-3.5" aria-hidden />Not granted</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function ModulesPage() {
  return (
    <PageFrame crumbs={[{ label: "Workspace", href: "/workspace" }, { label: "Assigned Modules" }]}>
      <PageHeader title="Assigned Modules" description="Your effective permissions. Read-only; ask an Organization Admin to change them." />
      <Card>
        <CardHeader title="Organization-wide access" description="Project and environment scopes arrive with projects in a later phase." />
        <Suspense>
          <Modules />
        </Suspense>
      </Card>
    </PageFrame>
  );
}
