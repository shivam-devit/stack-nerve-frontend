import { Database, Filter, History, X } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/app/card";
import { CursorPager } from "@/components/app/cursor-pager";
import { EmptyState } from "@/components/app/empty-state";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { ACTIVITY, ACTIVITY_KEYS, OUTCOME_KEYS, OUTCOMES, SECURITY_ACTION_KEYS, SECURITY_ACTIONS } from "@/lib/api/labels";
import { tryServerGet, type Loaded } from "@/lib/api/server";
import type { ActivityEventPage, MemberPage, OrganizationPage, SecurityEventPage } from "@/lib/api/types";
import { withParams, type SearchParams } from "@/lib/search-params";
import { loadOwnOrganization } from "@/lib/session";
import { cn } from "@/lib/utils";

import { filterParams, readAuditFilters, toApiQuery, type AuditFilters } from "./audit-query";
import { ActivityEventsTable, SecurityEventsTable, type NameMap } from "./audit-tables";

type Scope = "platform" | "organization";

type Result = { tab: "security"; page: Loaded<SecurityEventPage> } | { tab: "database"; page: Loaded<ActivityEventPage> };

const ENDPOINTS = {
  platform: { security: "/api/v1/platform/audit/security-events", database: "/api/v1/platform/audit/database-activity" },
  organization: { security: "/api/v1/organization/audit/security-events", database: "/api/v1/organization/audit/database-activity" },
} as const;

/** Display names for ids in the current page: organizations (platform) or members (own organization). First 100 only. */
async function loadNames(scope: Scope): Promise<{ people: NameMap; organizations: NameMap; organizationOptions: Array<[string, string]> }> {
  if (scope === "platform") {
    const orgs = await tryServerGet<OrganizationPage>("/api/v1/platform/organizations", { limit: 100 });
    const items = orgs.ok ? orgs.data.items : [];
    return {
      people: {},
      organizations: Object.fromEntries(items.map((o) => [o.id, o.name])),
      organizationOptions: items.map((o) => [o.id, o.name]),
    };
  }
  const [members, own] = await Promise.all([tryServerGet<MemberPage>("/api/v1/organization/members", { limit: 100 }), loadOwnOrganization()]);
  return {
    people: members.ok ? Object.fromEntries(members.data.items.map((m) => [m.id, m.username])) : {},
    organizations: own ? { [own.id]: own.name } : {},
    organizationOptions: [],
  };
}

function FilterBar({ filters, basePath, organizationOptions }: { filters: AuditFilters; basePath: string; organizationOptions: Array<[string, string]> }) {
  const security = filters.tab === "security";
  const label = "text-2xs font-semibold tracking-[0.05em] text-ink-3 uppercase";
  const control = "h-[30px] min-w-[140px] text-[12.5px]";
  return (
    <form method="get" action={basePath} className="flex flex-wrap items-end gap-2 border-b border-line px-4 py-3">
      {filters.tab === "database" ? <input type="hidden" name="tab" value="database" /> : null}
      {organizationOptions.length ? (
        <div className="flex flex-col gap-1">
          <label htmlFor="f-org" className={label}>Organization</label>
          <NativeSelect id="f-org" name="organization" defaultValue={filters.organizationId ?? ""} className={control}>
            <option value="">All</option>
            {organizationOptions.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </NativeSelect>
        </div>
      ) : null}
      {security ? (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-action" className={label}>Activity</label>
            <NativeSelect id="f-action" name="action" defaultValue={filters.action ?? ""} className={control}>
              <option value="">All</option>
              {SECURITY_ACTION_KEYS.map((key) => (
                <option key={key} value={key}>{SECURITY_ACTIONS[key]}</option>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-outcome" className={label}>Outcome</label>
            <NativeSelect id="f-outcome" name="outcome" defaultValue={filters.outcome ?? ""} className={control}>
              <option value="">All</option>
              {OUTCOME_KEYS.map((key) => (
                <option key={key} value={key}>{OUTCOMES[key]}</option>
              ))}
            </NativeSelect>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-1">
          <label htmlFor="f-category" className={label}>Activity</label>
          <NativeSelect id="f-category" name="category" defaultValue={filters.category ?? ""} className={control}>
            <option value="">All</option>
            {ACTIVITY_KEYS.map((key) => (
              <option key={key} value={key}>{ACTIVITY[key]}</option>
            ))}
          </NativeSelect>
        </div>
      )}
      <div className="flex flex-col gap-1">
        <label htmlFor="f-from" className={label}>From (UTC)</label>
        <Input id="f-from" type="date" name="from" defaultValue={filters.from} className={control} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="f-to" className={label}>To (UTC)</label>
        <Input id="f-to" type="date" name="to" defaultValue={filters.to} className={control} />
      </div>
      <Button type="submit" size="sm" className="h-[30px]">
        <Filter aria-hidden />
        Apply filters
      </Button>
    </form>
  );
}

function ActiveFilters({ filters, basePath, organizationNames }: { filters: AuditFilters; basePath: string; organizationNames: NameMap }) {
  const chips: Array<{ key: keyof AuditFilters; text: string }> = [];
  if (filters.organizationId) chips.push({ key: "organizationId", text: `Organization: ${organizationNames[filters.organizationId] ?? "selected"}` });
  if (filters.action) chips.push({ key: "action", text: SECURITY_ACTIONS[filters.action] });
  if (filters.outcome) chips.push({ key: "outcome", text: OUTCOMES[filters.outcome] });
  if (filters.category) chips.push({ key: "category", text: ACTIVITY[filters.category] });
  if (filters.from) chips.push({ key: "from", text: `From ${filters.from}` });
  if (filters.to) chips.push({ key: "to", text: `To ${filters.to}` });
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-line-subtle px-4 py-2 text-xs text-ink-3">
      <span>Filtered by</span>
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={withParams(basePath, filterParams(filters, { [chip.key]: undefined, cursor: undefined }))}
          className="inline-flex h-6 items-center gap-1 rounded-full bg-selected pr-1 pl-2 text-xs font-[550] text-brand-text no-underline hover:brightness-95"
          aria-label={`Remove filter ${chip.text}`}
        >
          {chip.text}
          <X className="size-3" aria-hidden />
        </Link>
      ))}
      <Link href={withParams(basePath, { tab: filters.tab === "database" ? "database" : undefined })} className="ml-1 text-xs text-brand-text">
        Clear all
      </Link>
    </div>
  );
}

async function AuditResults({ scope, basePath, searchParams }: { scope: Scope; basePath: string; searchParams: Promise<SearchParams> }) {
  const filters = readAuditFilters(await searchParams, scope === "platform");
  const load = async (): Promise<Result> =>
    filters.tab === "security"
      ? { tab: "security", page: await tryServerGet<SecurityEventPage>(ENDPOINTS[scope].security, toApiQuery(filters)) }
      : { tab: "database", page: await tryServerGet<ActivityEventPage>(ENDPOINTS[scope].database, toApiQuery(filters)) };
  const [names, result] = await Promise.all([loadNames(scope), load()]);
  const { page } = result;
  const showOrganization = scope === "platform";
  const firstHref = withParams(basePath, filterParams(filters, { cursor: undefined }));
  const filtered = Boolean(filters.organizationId || filters.action || filters.outcome || filters.category || filters.from || filters.to);

  let body: React.ReactNode;
  if (!page.ok) {
    body = <ApiErrorState error={page.error} retryHref={firstHref} what="audit events" />;
  } else if (!page.data.items.length) {
    body =
      filters.tab === "database" && !filtered ? (
        <EmptyState icon={Database} title="No database activity yet">
          Database tools (schemas, queries, data changes) arrive in a later phase. Their activity will appear here as metadata only.
        </EmptyState>
      ) : (
        <EmptyState
          icon={History}
          title={filtered ? "No events match these filters" : "No events yet"}
          action={filtered ? <Button asChild size="sm"><Link href={withParams(basePath, { tab: filters.tab === "database" ? "database" : undefined })}>Clear filters</Link></Button> : null}
        >
          {filtered ? "Try a wider date range or fewer filters." : "Security and administration events will appear here as they happen."}
        </EmptyState>
      );
  } else {
    body = (
      <>
        {result.tab === "security" && result.page.ok ? (
          <SecurityEventsTable events={result.page.data.items} people={names.people} organizations={names.organizations} showOrganization={showOrganization} />
        ) : result.tab === "database" && result.page.ok ? (
          <ActivityEventsTable events={result.page.data.items} people={names.people} organizations={names.organizations} showOrganization={showOrganization} />
        ) : null}
        <CursorPager
          shown={page.data.items.length}
          noun="events"
          isFirstPage={!filters.cursor}
          firstHref={firstHref}
          nextHref={page.data.next_cursor ? withParams(basePath, filterParams(filters, { cursor: page.data.next_cursor })) : null}
        />
      </>
    );
  }

  return (
    <>
      <FilterBar filters={filters} basePath={basePath} organizationOptions={names.organizationOptions} />
      <ActiveFilters filters={filters} basePath={basePath} organizationNames={names.organizations} />
      {body}
    </>
  );
}

async function Tabs({ basePath, searchParams }: { basePath: string; searchParams: Promise<SearchParams> }) {
  const database = (await searchParams).tab === "database";
  const tab = (active: boolean) =>
    cn(
      "relative inline-flex h-10 items-center gap-1.5 px-0.5 text-sm font-[550] whitespace-nowrap no-underline",
      active ? "text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand" : "text-ink-3 hover:text-ink",
    );
  return (
    <nav aria-label="Audit category" className="flex gap-[18px] overflow-x-auto border-b border-line px-4">
      <Link href={basePath} aria-current={database ? undefined : "page"} className={tab(!database)}>
        Security &amp; administration
      </Link>
      <Link href={withParams(basePath, { tab: "database" })} aria-current={database ? "page" : undefined} className={tab(database)}>
        Database activity
        <Badge tone="pending" className="h-[18px] px-1.5 text-2xs">Later phase</Badge>
      </Link>
    </nav>
  );
}

export function AuditView({ scope, basePath, searchParams }: { scope: Scope; basePath: string; searchParams: Promise<SearchParams> }) {
  return (
    <Card>
      <Suspense fallback={<div className="h-10 border-b border-line" />}>
        <Tabs basePath={basePath} searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<TableSkeleton columns={6} rows={8} />}>
        <AuditResults scope={scope} basePath={basePath} searchParams={searchParams} />
      </Suspense>
      <p className="border-t border-line px-4 py-2.5 text-xs text-ink-3">
        Metadata only. Times in UTC. Filters are the ones the API supports{scope === "platform" ? "; user names aren't resolved across organizations" : ""}.
      </p>
    </Card>
  );
}
