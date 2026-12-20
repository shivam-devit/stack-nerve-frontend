import { Building2, Clock, Globe, KeyRound, LogIn, ShieldCheck, Smartphone, Users, type LucideIcon } from "lucide-react";
import { createElement } from "react";

import { SECURITY_ACTIONS } from "@/lib/api/labels";
import type { SecurityEvent } from "@/lib/api/types";
import { formatDateTime, humanize } from "@/lib/format";

import { OutcomeLabel } from "./outcome-label";

/** Icon per action family, as in the approved design. */
export function activityIcon(action: string): LucideIcon {
  if (action.startsWith("auth.ip") || action.startsWith("ip_allowlist")) return Globe;
  if (action.startsWith("auth.totp") || action.includes("recovery")) return Smartphone;
  if (action.startsWith("auth")) return LogIn;
  if (action.startsWith("session")) return Clock;
  if (action.startsWith("user")) return Users;
  if (action.startsWith("organization")) return Building2;
  if (action.startsWith("permission")) return KeyRound;
  return ShieldCheck;
}

export function ActivityName({ action }: { action: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid size-[26px] flex-none place-items-center rounded-[7px] border border-line bg-panel text-ink-2">
        {createElement(activityIcon(action), { className: "size-3.5", "aria-hidden": true })}
      </span>
      <b className="font-semibold">{SECURITY_ACTIONS[action as SecurityEvent["action"]] ?? humanize(action)}</b>
    </span>
  );
}

/** Compact list of the newest security events for overview cards. */
export function RecentEvents({ events, showOrganization }: { events: SecurityEvent[]; showOrganization: boolean }) {
  return (
    <ul className="divide-y divide-line-subtle">
      {events.map((event) => (
        <li key={event.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
          <ActivityName action={event.action} />
          <OutcomeLabel outcome={event.outcome} />
          <span className="ml-auto flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
            {showOrganization ? <span className="mono">{event.organization_slug ?? "platform"}</span> : null}
            <span className="mono">{event.actor_username ?? "system"}</span>
            <span>{formatDateTime(event.occurred_at)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
