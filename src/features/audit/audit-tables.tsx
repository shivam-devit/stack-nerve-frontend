"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ACTIVITY, SECURITY_ACTIONS } from "@/lib/api/labels";
import type { ActivityEvent, SecurityEvent } from "@/lib/api/types";
import { formatDateTime, humanize } from "@/lib/format";

import { AuditDetail, OutcomeLabel, type DetailSection } from "./audit-detail";

export type NameMap = Record<string, string>;

function shortId(id: string) {
  return `${id.slice(0, 8)}…`;
}

function Person({ id, names }: { id: string | null | undefined; names: NameMap }) {
  if (!id) return <span className="text-ink-3">System</span>;
  const name = names[id];
  return name ? <span className="mono">{name}</span> : <span className="mono text-ink-3" title={id}>{shortId(id)}</span>;
}

function OpenButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-left font-semibold text-ink after:absolute after:inset-0 hover:underline focus-visible:outline-offset-[-2px]">
      {label}
    </button>
  );
}

export function SecurityEventsTable({ events, people, organizations, showOrganization }: { events: SecurityEvent[]; people: NameMap; organizations: NameMap; showOrganization: boolean }) {
  const [open, setOpen] = useState<SecurityEvent | null>(null);
  const label = (event: SecurityEvent) => SECURITY_ACTIONS[event.action] ?? humanize(event.action);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Event</TableHead>
            <TableHead>Actor</TableHead>
            {showOrganization ? <TableHead>Organization</TableHead> : null}
            <TableHead>Source IP</TableHead>
            <TableHead>Outcome</TableHead>
            <TableHead>Time (UTC)</TableHead>
            <TableHead className="w-10"><span className="sr-only">Details</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id} className="relative [&:hover>td]:bg-hover">
              <TableCell>
                <OpenButton label={label(event)} onClick={() => setOpen(event)} />
                {event.target_type ? <span className="block text-2xs text-ink-3">Target: {event.target_type}</span> : null}
              </TableCell>
              <TableCell><Person id={event.actor_user_id} names={people} /></TableCell>
              {showOrganization ? (
                <TableCell>{event.organization_id ? organizations[event.organization_id] ?? <span className="mono text-ink-3">{shortId(event.organization_id)}</span> : <span className="text-ink-3">Platform</span>}</TableCell>
              ) : null}
              <TableCell className="mono">{event.source_ip ?? "—"}</TableCell>
              <TableCell><OutcomeLabel outcome={event.outcome} /></TableCell>
              <TableCell className="text-ink-3">{formatDateTime(event.occurred_at).replace(" UTC", "")}</TableCell>
              <TableCell className="text-ink-3"><ChevronRight className="size-4" aria-hidden /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {open ? (
        <AuditDetail
          open
          onOpenChange={(next) => !next && setOpen(null)}
          title={label(open)}
          outcome={open.outcome}
          occurredAt={formatDateTime(open.occurred_at)}
          sections={securitySections(open, people, organizations)}
        />
      ) : null}
    </>
  );
}

function securitySections(event: SecurityEvent, people: NameMap, organizations: NameMap): DetailSection[] {
  const details = Object.entries(event.details ?? {});
  return [
    {
      title: "Event",
      rows: [
        { label: "Category", value: "Security & administration" },
        { label: "Activity", value: SECURITY_ACTIONS[event.action] ?? event.action },
        { label: "Action code", value: event.action, mono: true },
        { label: "Outcome", value: <OutcomeLabel outcome={event.outcome} /> },
      ],
    },
    {
      title: "Actor",
      rows: [
        { label: "User", value: event.actor_user_id ? people[event.actor_user_id] ?? event.actor_user_id : "System", mono: true },
        { label: "Source IP", value: event.source_ip ?? "—", mono: true },
      ],
    },
    {
      title: "Scope",
      rows: [
        {
          label: "Organization",
          value: event.organization_id ? organizations[event.organization_id] ?? event.organization_id : "Platform",
        },
        ...(event.target_type ? [{ label: "Target", value: `${humanize(event.target_type)} · ${event.target_id ?? "—"}`, mono: true }] : []),
      ],
    },
    ...(details.length
      ? [{ title: "Details", rows: details.map(([key, value]) => ({ label: humanize(key), value: String(value), mono: true })) }]
      : []),
    {
      title: "Correlation",
      rows: [
        { label: "Event ID", value: event.id, mono: true },
        { label: "Request ID", value: event.request_id ?? "—", mono: true },
        { label: "Sequence", value: String(event.seq), mono: true },
      ],
    },
  ];
}

export function ActivityEventsTable({ events, people, organizations, showOrganization }: { events: ActivityEvent[]; people: NameMap; organizations: NameMap; showOrganization: boolean }) {
  const [open, setOpen] = useState<ActivityEvent | null>(null);
  const label = (event: ActivityEvent) => ACTIVITY[event.category] ?? humanize(event.category);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Activity</TableHead>
            <TableHead>Actor</TableHead>
            {showOrganization ? <TableHead>Organization</TableHead> : null}
            <TableHead>Result</TableHead>
            <TableHead className="text-right">Duration</TableHead>
            <TableHead className="text-right">Rows</TableHead>
            <TableHead>Time (UTC)</TableHead>
            <TableHead className="w-10"><span className="sr-only">Details</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id} className="relative [&:hover>td]:bg-hover">
              <TableCell><OpenButton label={label(event)} onClick={() => setOpen(event)} /></TableCell>
              <TableCell><Person id={event.actor_user_id} names={people} /></TableCell>
              {showOrganization ? <TableCell>{organizations[event.organization_id] ?? <span className="mono text-ink-3">{shortId(event.organization_id)}</span>}</TableCell> : null}
              <TableCell><OutcomeLabel outcome={event.result} /></TableCell>
              <TableCell className="text-right tabular-nums">{event.duration_ms} ms</TableCell>
              <TableCell className="text-right tabular-nums">{event.affected_rows ?? "—"}</TableCell>
              <TableCell className="text-ink-3">{formatDateTime(event.occurred_at).replace(" UTC", "")}</TableCell>
              <TableCell className="text-ink-3"><ChevronRight className="size-4" aria-hidden /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {open ? (
        <AuditDetail
          open
          onOpenChange={(next) => !next && setOpen(null)}
          title={label(open)}
          outcome={open.result}
          occurredAt={formatDateTime(open.occurred_at)}
          sections={[
            {
              title: "Event",
              rows: [
                { label: "Category", value: "Database activity" },
                { label: "Activity code", value: open.category, mono: true },
                { label: "Result", value: <OutcomeLabel outcome={open.result} /> },
                { label: "Duration", value: `${open.duration_ms} ms` },
                { label: "Affected rows", value: open.affected_rows === null || open.affected_rows === undefined ? "—" : String(open.affected_rows) },
              ],
            },
            {
              title: "Actor",
              rows: [
                { label: "User", value: people[open.actor_user_id] ?? open.actor_user_id, mono: true },
                { label: "Source IP", value: open.source_ip ?? "—", mono: true },
              ],
            },
            {
              title: "Scope",
              rows: [
                { label: "Organization", value: organizations[open.organization_id] ?? open.organization_id },
                { label: "Project", value: open.project_id ?? "—", mono: true },
                { label: "Environment", value: open.environment_id ?? "—", mono: true },
                { label: "Connection", value: open.connection_id ?? "—", mono: true },
              ],
            },
            {
              title: "Correlation",
              rows: [
                { label: "Event ID", value: open.id, mono: true },
                { label: "Request ID", value: open.request_id ?? "—", mono: true },
              ],
            },
          ]}
        />
      ) : null}
    </>
  );
}
