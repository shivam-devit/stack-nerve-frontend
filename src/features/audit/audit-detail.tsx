"use client";

import { CircleAlert, CircleCheck, CircleSlash, EyeOff, History } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type DetailSection = { title: string; rows: Array<{ label: string; value: ReactNode; mono?: boolean }> };

const NEVER_SHOWN = [
  "SQL text",
  "SQL parameters",
  "Result rows",
  "Record values",
  "Passwords",
  "TOTP secrets",
  "Recovery codes",
  "Session tokens",
  "Database credentials",
];

export function OutcomeLabel({ outcome }: { outcome: string }) {
  if (outcome === "success")
    return (
      <span className="inline-flex items-center gap-1.5 font-[550] text-ok">
        <CircleCheck className="size-3.5" aria-hidden />
        Success
      </span>
    );
  if (outcome === "denied")
    return (
      <span className="inline-flex items-center gap-1.5 font-[550] text-warn">
        <CircleSlash className="size-3.5" aria-hidden />
        Denied
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 font-[550] text-err">
      <CircleAlert className="size-3.5" aria-hidden />
      {outcome === "cancelled" ? "Cancelled" : "Failure"}
    </span>
  );
}

/** Side drawer for one audit event. Shows metadata the API returns; there is nothing sensitive to hide because the API never sends it. */
export function AuditDetail({
  open,
  onOpenChange,
  title,
  outcome,
  occurredAt,
  sections,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  outcome: string;
  occurredAt: string;
  sections: DetailSection[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="drawer">
        <div className="flex items-start gap-3 border-b border-line py-[18px] pr-14 pl-5">
          <span className="grid size-9 flex-none place-items-center rounded-lg border border-line bg-panel text-ink-2">
            <History className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="flex flex-wrap items-center gap-2">
              <OutcomeLabel outcome={outcome} />
              <span className="mono">{occurredAt}</span>
            </DialogDescription>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-[18px] overflow-auto px-5 py-4">
          {sections
            .filter((section) => section.rows.length)
            .map((section) => (
              <section key={section.title}>
                <h3 className="eyebrow mb-1">{section.title}</h3>
                <dl className="kv">
                  {section.rows.map((row) => (
                    <Fragment key={row.label}>
                      <dt>{row.label}</dt>
                      <dd className={cn(row.mono && "mono")}>{row.value}</dd>
                    </Fragment>
                  ))}
                </dl>
              </section>
            ))}
          <div className="flex flex-col gap-1.5 rounded-md border border-dashed border-line-strong bg-panel p-3 text-xs text-ink-2">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              <EyeOff className="size-3.5" aria-hidden />
              Never in the audit log, for anyone, including Platform Super Admins
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {NEVER_SHOWN.map((item) => (
                <li key={item}>
                  <Badge tone="neutral" className="rounded-xs bg-surface">
                    {item}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
