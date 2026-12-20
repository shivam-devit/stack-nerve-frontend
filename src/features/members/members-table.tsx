import { ChevronRight, Smartphone } from "lucide-react";
import Link from "next/link";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Member } from "@/lib/api/types";
import { formatDate, initials } from "@/lib/format";

import { Avatar, RoleBadge, StatusBadge } from "./member-badges";

/** With `hrefFor` rows open the member; without it the list is read-only (Platform Super Admin). */
export function MembersTable({ items, hrefFor, currentUserId }: { items: Member[]; hrefFor?: (member: Member) => string; currentUserId?: string }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Member</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Two-step</TableHead>
          <TableHead>Created</TableHead>
          <TableHead>Activated</TableHead>
          {hrefFor ? (
            <TableHead className="w-10">
              <span className="sr-only">Open</span>
            </TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((member) => (
          <TableRow key={member.id} className={hrefFor ? "relative [&:hover>td]:bg-hover" : undefined}>
            <TableCell>
              <div className="flex items-center gap-2.5">
                <Avatar initials={initials(member.display_name)} size="sm" />
                <div className="min-w-0">
                  {hrefFor ? (
                    <Link href={hrefFor(member)} className="block leading-tight font-semibold text-ink no-underline after:absolute after:inset-0 hover:underline">
                      {member.display_name}
                    </Link>
                  ) : (
                    <span className="block leading-tight font-semibold">{member.display_name}</span>
                  )}
                  <span className="mono text-2xs! text-ink-3">
                    {member.username}
                    {member.id === currentUserId ? " · you" : ""}
                  </span>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <RoleBadge role={member.role} />
            </TableCell>
            <TableCell>
              <StatusBadge status={member.status} />
            </TableCell>
            <TableCell>
              {member.mfa_enrolled ? (
                <span className="inline-flex items-center gap-1.5 text-ok">
                  <Smartphone className="size-3.5" aria-hidden />
                  Enrolled
                </span>
              ) : (
                <span className="text-ink-3">Not yet</span>
              )}
            </TableCell>
            <TableCell className="text-ink-3">{formatDate(member.created_at)}</TableCell>
            <TableCell className="text-ink-3">{formatDate(member.activated_at)}</TableCell>
            {hrefFor ? (
              <TableCell className="text-ink-3">
                <ChevronRight className="size-4" aria-hidden />
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
