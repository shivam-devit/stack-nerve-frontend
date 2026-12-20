"use client";

import { ChevronRight, Database } from "lucide-react";
import { createElement, useState, type ReactNode } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ACTIVITY, DETAIL_LABEL, SECURITY_ACTIONS } from "@/lib/api/labels";
import type { ActivityEvent, SecurityEvent } from "@/lib/api/types";
import { formatDateTime, humanize } from "@/lib/format";

import { AuditDetail, type DetailSection } from "./audit-detail";
import { OutcomeLabel } from "./outcome-label";
import { activityIcon } from "./recent-events";

const dash = "—";
const time = (iso: string) => formatDateTime(iso).replace(" UTC", "");

function EventName({ icon, label, onOpen }: { icon: ReactNode; label: string; onOpen: () => void }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid size-[26px] flex-none place-items-center rounded-[7px] border border-line bg-panel text-ink-2">{icon}</span>
      <button
        type="button"
        onClick={onOpen}
        className="text-left font-semibold text-ink after:absolute after:inset-0 hover:underline focus-visible:outline-offset-[-2px]"
      >
        {label}
      </button>
    </span>
  );
}

function User({ name }: { name: string | null | undefined }) {
  return name ? <span className="mono">{name}</span> : <span className="text-ink-3">System</span>;
}

function Organization({ slug }: { slug: string | null | undefined }) {
  return slug ? <span className="mono">{slug}</span> : <span className="text-ink-3">Platform</span>;
}

function Head({ showOrganization }: { showOrganization: boolean }) {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Time (UTC)</TableHead>
        <TableHead>Activity</TableHead>
        <TableHead>Outcome</TableHead>
        {showOrganization ? <TableHead>Organization</TableHead> : null}
        <TableHead>User</TableHead>
        <TableHead>Source IP</TableHead>
        <TableHead className="w-10">
          <span className="sr-only">Details</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}

const securityLabel = (event: SecurityEvent) => SECURITY_ACTIONS[event.action] ?? humanize(event.action);
const securityIcon = (event: SecurityEvent, className = "size-3.5") => createElement(activityIcon(event.action), { className, "aria-hidden": true });

export function SecurityEventsTable({ events, showOrganization }: { events: SecurityEvent[]; showOrganization: boolean }) {
  const [open, setOpen] = useState<SecurityEvent | null>(null);
  return (
    <>
      <Table>
        <Head showOrganization={showOrganization} />
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id} className="relative [&:hover>td]:bg-hover">
              <TableCell className="whitespace-nowrap text-ink-3">{time(event.occurred_at)}</TableCell>
              <TableCell>
                <EventName icon={securityIcon(event)} label={securityLabel(event)} onOpen={() => setOpen(event)} />
              </TableCell>
              <TableCell>
                <OutcomeLabel outcome={event.outcome} />
              </TableCell>
              {showOrganization ? (
                <TableCell>
                  <Organization slug={event.organization_slug} />
                </TableCell>
              ) : null}
              <TableCell>
                <User name={event.actor_username} />
              </TableCell>
              <TableCell className="mono">{event.source_ip ?? dash}</TableCell>
              <TableCell className="text-ink-3">
                <ChevronRight className="size-4" aria-hidden />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {open ? (
        <AuditDetail
          open
          onOpenChange={(next) => !next && setOpen(null)}
          title={securityLabel(open)}
          icon={securityIcon(open, "size-4")}
          outcome={open.outcome}
          occurredAt={formatDateTime(open.occurred_at)}
          sections={securitySections(open)}
        />
      ) : null}
    </>
  );
}

function detailValue(value: unknown): string {
  if (value === null || value === undefined) return dash;
  if (typeof value === "string") return value;
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function securitySections(event: SecurityEvent): DetailSection[] {
  const details = Object.entries(event.details ?? {});
  return [
    {
      title: "Event",
      rows: [
        { label: "Activity code", value: event.action, mono: true },
        { label: "Outcome", value: <OutcomeLabel outcome={event.outcome} /> },
        { label: "Occurred", value: formatDateTime(event.occurred_at) },
        { label: "Organization", value: <Organization slug={event.organization_slug} /> },
        { label: "Stream position", value: `#${event.seq}`, mono: true },
      ],
    },
    {
      title: "Who and where",
      rows: [
        { label: "User", value: <User name={event.actor_username} /> },
        { label: "Source IP", value: event.source_ip ?? dash, mono: true },
        ...(event.target_type ? [{ label: "Target", value: `${humanize(event.target_type)} · ${event.target_id ?? dash}`, mono: true }] : []),
      ],
    },
    {
      title: "Operation metadata",
      rows: details.map(([key, value]) => ({ label: DETAIL_LABEL[key] ?? humanize(key), value: detailValue(value), mono: true })),
    },
    {
      title: "Correlation",
      rows: [
        { label: "Event ID", value: event.id, mono: true },
        { label: "Request ID", value: event.request_id ?? dash, mono: true },
      ],
    },
  ];
}

const activityLabel = (event: ActivityEvent) => ACTIVITY[event.category] ?? humanize(event.category);

export function ActivityEventsTable({ events, showOrganization }: { events: ActivityEvent[]; showOrganization: boolean }) {
  const [open, setOpen] = useState<ActivityEvent | null>(null);
  return (
    <>
      <Table>
        <Head showOrganization={showOrganization} />
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id} className="relative [&:hover>td]:bg-hover">
              <TableCell className="whitespace-nowrap text-ink-3">{time(event.occurred_at)}</TableCell>
              <TableCell>
                <EventName icon={<Database className="size-3.5" aria-hidden />} label={activityLabel(event)} onOpen={() => setOpen(event)} />
              </TableCell>
              <TableCell>
                <OutcomeLabel outcome={event.result} />
              </TableCell>
              {showOrganization ? (
                <TableCell>
                  <Organization slug={event.organization_slug} />
                </TableCell>
              ) : null}
              <TableCell>
                <User name={event.actor_username} />
              </TableCell>
              <TableCell className="mono">{event.source_ip ?? dash}</TableCell>
              <TableCell className="text-ink-3">
                <ChevronRight className="size-4" aria-hidden />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {open ? (
        <AuditDetail
          open
          onOpenChange={(next) => !next && setOpen(null)}
          title={activityLabel(open)}
          icon={<Database className="size-4" aria-hidden />}
          outcome={open.result}
          occurredAt={formatDateTime(open.occurred_at)}
          sections={[
            {
              title: "Event",
              rows: [
                { label: "Activity code", value: open.category, mono: true },
                { label: "Result", value: <OutcomeLabel outcome={open.result} /> },
                { label: "Occurred", value: formatDateTime(open.occurred_at) },
                { label: "Organization", value: <Organization slug={open.organization_slug} /> },
              ],
            },
            {
              title: "Who and where",
              rows: [
                { label: "User", value: <User name={open.actor_username} /> },
                { label: "Source IP", value: open.source_ip ?? dash, mono: true },
              ],
            },
            {
              title: "Operation metadata",
              rows: [
                { label: "Duration", value: `${open.duration_ms} ms` },
                { label: "Affected rows", value: open.affected_rows === null || open.affected_rows === undefined ? dash : String(open.affected_rows) },
                { label: "Project", value: open.project_id ?? dash, mono: true },
                { label: "Environment", value: open.environment_id ?? dash, mono: true },
                { label: "Connection", value: open.connection_id ?? dash, mono: true },
              ],
            },
            {
              title: "Correlation",
              rows: [
                { label: "Event ID", value: open.id, mono: true },
                { label: "Request ID", value: open.request_id ?? dash, mono: true },
              ],
            },
          ]}
        />
      ) : null}
    </>
  );
}
