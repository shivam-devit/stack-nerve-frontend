import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONE = {
  brand: "border-brand/25 bg-brand-subtle text-brand-text",
  ok: "border-ok-border bg-ok-bg text-ok",
  warn: "border-warn-border bg-warn-bg text-warn",
  err: "border-err-border bg-err-bg text-err",
} as const;

export function AuthHeading({
  icon: Icon,
  tone = "brand",
  title,
  children,
  focusRef,
}: {
  icon?: LucideIcon;
  tone?: keyof typeof TONE;
  title: string;
  children?: ReactNode;
  focusRef?: React.Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {Icon ? (
        <span className={cn("mb-1.5 grid size-11 place-items-center rounded-lg border", TONE[tone])}>
          <Icon className="size-5" aria-hidden />
        </span>
      ) : null}
      <h1 ref={focusRef} tabIndex={-1} className="outline-none">
        {title}
      </h1>
      {children ? <div className="text-ink-2">{children}</div> : null}
    </div>
  );
}
