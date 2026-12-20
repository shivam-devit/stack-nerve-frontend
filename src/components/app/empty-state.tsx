import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  tone = "neutral",
  className,
  headingLevel = 3,
}: {
  icon: LucideIcon;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  tone?: "neutral" | "err";
  className?: string;
  headingLevel?: 1 | 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={cn("flex flex-col items-center gap-2 px-5 py-10 text-center", className)}>
      <div
        className={cn(
          "mb-2 grid size-[52px] place-items-center rounded-[14px] border",
          tone === "err"
            ? "border-err-border bg-err-bg text-err shadow-[0_0_0_6px_var(--err-bg)]"
            : "border-line bg-panel text-ink-3 shadow-[0_0_0_6px_var(--panel)]",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </div>
      <Heading className={cn(headingLevel === 1 && "text-xl")}>{title}</Heading>
      {children ? <div className="max-w-[420px] text-sm text-ink-2">{children}</div> : null}
      {action ? <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
