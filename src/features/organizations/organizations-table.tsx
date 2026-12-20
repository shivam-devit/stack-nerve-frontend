import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { OrganizationSummary } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export function OrganizationsTable({ items, compact = false }: { items: OrganizationSummary[]; compact?: boolean }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Organization</TableHead>
          {compact ? null : <TableHead>Slug</TableHead>}
          <TableHead className="text-right">Members</TableHead>
          <TableHead className="text-right">Active admins</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="w-10">
            <span className="sr-only">Open</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((org) => (
          <TableRow key={org.id} className="relative [&:hover>td]:bg-hover">
            <TableCell>
              <Link href={`/platform/organizations/${org.id}`} className="font-semibold text-ink no-underline after:absolute after:inset-0 hover:underline">
                {org.name}
              </Link>
              {compact ? <span className="mono block text-2xs! text-ink-3">{org.slug}</span> : null}
            </TableCell>
            {compact ? null : <TableCell className="mono">{org.slug}</TableCell>}
            <TableCell className="text-right tabular-nums">{org.member_count}</TableCell>
            <TableCell className="text-right tabular-nums">
              {org.active_admin_count === 0 ? <span className="font-semibold text-warn">0</span> : org.active_admin_count}
            </TableCell>
            <TableCell className="text-ink-3">{formatDate(org.created_at)}</TableCell>
            <TableCell className="text-ink-3">
              <ChevronRight className="size-4" aria-hidden />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
