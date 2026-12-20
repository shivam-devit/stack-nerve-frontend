import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { STATUS } from "@/lib/api/labels";
import type { Role, UserStatus } from "@/lib/api/types";
import { ROLE_LABEL } from "@/lib/session";

export function StatusBadge({ status }: { status: UserStatus }) {
  const { label, tone } = STATUS[status];
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  if (role === "DEVELOPER") return <Badge tone="neutral">{ROLE_LABEL[role]}</Badge>;
  return (
    <Badge tone={role === "PLATFORM_SUPER_ADMIN" ? "platform" : "info"}>
      <ShieldCheck aria-hidden />
      {ROLE_LABEL[role]}
    </Badge>
  );
}

export function Avatar({ initials, size = "md" }: { initials: string; size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "size-11 text-sm" : size === "sm" ? "size-[26px] text-[10px]" : "size-7 text-2xs";
  return (
    <span
      aria-hidden
      className={`grid flex-none place-items-center rounded-full bg-[linear-gradient(140deg,#3C4A66,#1B2333)] font-semibold text-white ${box}`}
    >
      {initials}
    </span>
  );
}
