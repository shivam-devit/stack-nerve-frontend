import { ACTIVITY_KEYS, OUTCOME_KEYS, SECURITY_ACTION_KEYS } from "@/lib/api/labels";
import type { ActivityCategory, AuditOutcome, SecurityAction } from "@/lib/api/types";
import { oneOf, param, uuid, type SearchParams } from "@/lib/search-params";

export type AuditTab = "security" | "database";

/** Only filters the contract supports for each listing. Unknown values are ignored, never forwarded. */
export type AuditFilters = {
  tab: AuditTab;
  organizationId?: string;
  action?: SecurityAction;
  outcome?: AuditOutcome;
  category?: ActivityCategory;
  from?: string;
  to?: string;
  cursor?: string;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function readAuditFilters(params: SearchParams, platform: boolean): AuditFilters {
  const tab = param(params, "tab") === "database" ? "database" : "security";
  const date = (key: string) => {
    const value = param(params, key);
    return value && DATE.test(value) ? value : undefined;
  };
  return {
    tab,
    organizationId: platform ? uuid(param(params, "organization")) : undefined,
    action: tab === "security" ? oneOf(param(params, "action"), SECURITY_ACTION_KEYS) : undefined,
    outcome: tab === "security" ? oneOf(param(params, "outcome"), OUTCOME_KEYS) : undefined,
    category: tab === "database" ? oneOf(param(params, "category"), ACTIVITY_KEYS) : undefined,
    from: date("from"),
    to: date("to"),
    cursor: param(params, "cursor"),
  };
}

/** Dates are whole UTC days: `from` is inclusive, `to` covers the whole selected day. */
export function toApiQuery(filters: AuditFilters) {
  const nextDay = (day: string) => {
    const date = new Date(`${day}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString();
  };
  return {
    organization_id: filters.organizationId,
    action: filters.action,
    outcome: filters.outcome,
    category: filters.category,
    from: filters.from ? `${filters.from}T00:00:00Z` : undefined,
    to: filters.to ? nextDay(filters.to) : undefined,
    cursor: filters.cursor,
    limit: 50,
  };
}

export function filterParams(filters: AuditFilters, overrides: Partial<Record<keyof AuditFilters, string | undefined>> = {}) {
  const merged = { ...filters, ...overrides };
  return {
    tab: merged.tab === "database" ? "database" : undefined,
    organization: merged.organizationId,
    action: merged.action,
    outcome: merged.outcome,
    category: merged.category,
    from: merged.from,
    to: merged.to,
    cursor: merged.cursor,
  };
}
