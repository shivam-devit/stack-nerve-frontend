"use client";

import { EyeOff } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { NeverShown } from "./never-shown";
import { OutcomeLabel } from "./outcome-label";

export type DetailSection = { title: string; rows: Array<{ label: string; value: ReactNode; mono?: boolean }> };

/** Side drawer for one audit event. It shows only metadata the API returns; the API never sends anything sensitive. */
export function AuditDetail({
  open,
  onOpenChange,
  title,
  icon,
  outcome,
  occurredAt,
  sections,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  icon: ReactNode;
  outcome: string;
  occurredAt: string;
  sections: DetailSection[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="drawer">
        <div className="flex items-start gap-3 border-b border-line py-[18px] pr-14 pl-5">
          <span className="grid size-9 flex-none place-items-center rounded-lg border border-line bg-panel text-ink-2">{icon}</span>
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
                      <dd className={cn(row.mono && "mono", "[overflow-wrap:anywhere]")}>{row.value}</dd>
                    </Fragment>
                  ))}
                </dl>
              </section>
            ))}
          <div className="flex flex-col gap-2 rounded-md border border-dashed border-line-strong bg-panel p-3 text-xs text-ink-2">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              <EyeOff className="size-3.5" aria-hidden />
              Not part of audit records
            </p>
            <NeverShown />
            <p>Audit history is append-only and hash-chained per organization. This view is read-only.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
