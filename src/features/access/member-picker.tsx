import Link from "next/link";

import { Card, CardHeader } from "@/components/app/card";
import type { Member } from "@/lib/api/types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

import { Avatar, StatusBadge } from "../members/member-badges";

export function MemberPicker({ title, members, selectedId, hrefFor, emptyText }: { title: string; members: Member[]; selectedId?: string; hrefFor: (m: Member) => string; emptyText: string }) {
  return (
    <Card className="self-start">
      <CardHeader title={<span className="flex items-center gap-2">{title}<span className="rounded-full bg-sunken px-1.5 text-2xs leading-[18px] font-semibold text-ink-2">{members.length}</span></span>} />
      {members.length ? (
        <nav aria-label={title} className="flex flex-col gap-px p-1.5 max-xl:flex-row max-xl:overflow-x-auto">
          {members.map((member) => {
            const active = member.id === selectedId;
            return (
              <Link
                key={member.id}
                href={hrefFor(member)}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-md p-2 text-ink no-underline hover:bg-hover max-xl:min-w-[220px]",
                  active && "bg-selected hover:bg-selected",
                )}
              >
                <Avatar initials={initials(member.display_name)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm leading-tight font-semibold">{member.display_name}</span>
                  <span className="mono block truncate text-2xs! text-ink-3">{member.username}</span>
                  {member.status !== "active" ? (
                    <span className="mt-1 block">
                      <StatusBadge status={member.status} />
                    </span>
                  ) : null}
                </span>
              </Link>
            );
          })}
        </nav>
      ) : (
        <p className="p-4 text-sm text-ink-3">{emptyText}</p>
      )}
    </Card>
  );
}
