import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex h-[22px] shrink-0 items-center gap-[5px] whitespace-nowrap rounded-full border px-2 text-xs font-[550] [&_svg]:size-3",
  {
    variants: {
      tone: {
        ok: "border-ok-border bg-ok-bg text-ok",
        warn: "border-warn-border bg-warn-bg text-warn",
        err: "border-err-border bg-err-bg text-err",
        info: "border-brand/25 bg-brand-subtle text-brand-text",
        neutral: "border-line bg-sunken text-ink-2",
        platform: "border-plat bg-plat text-plat-text",
        pending: "border-dashed border-ai-border bg-ai-subtle text-ai-text",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
)

function Badge({
  className,
  tone,
  dot = false,
  children,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { dot?: boolean }) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}

export { Badge, badgeVariants }
