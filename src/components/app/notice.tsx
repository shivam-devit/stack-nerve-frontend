import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  info: { box: "border-brand/25 bg-brand-subtle text-brand-text", Icon: Info },
  ok: { box: "border-ok-border bg-ok-bg text-ok", Icon: CircleCheck },
  warn: { box: "border-warn-border bg-warn-bg text-warn", Icon: TriangleAlert },
  err: { box: "border-err-border bg-err-bg text-err", Icon: CircleAlert },
  neutral: { box: "border-line bg-panel text-ink-2", Icon: Info },
} as const;

export type NoticeTone = keyof typeof TONES;

export function Notice({
  tone = "neutral",
  title,
  children,
  action,
  role,
  className,
}: {
  tone?: NoticeTone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  role?: "alert" | "status";
  className?: string;
}) {
  const { box, Icon } = TONES[tone];
  return (
    <div role={role} className={cn("flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm", box, className)}>
      <Icon className="mt-0.5 size-4 flex-none" aria-hidden />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="text-ink-2">{children}</div> : null}
      </div>
      {action ? <div className="flex-none self-center">{action}</div> : null}
    </div>
  );
}
