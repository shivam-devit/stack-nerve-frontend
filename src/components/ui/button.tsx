import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-transparent font-[550] no-underline transition-[background-color,border-color,box-shadow,filter] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary:
          "bg-brand text-white shadow-[var(--sh-xs),inset_0_1px_0_rgb(255_255_255/0.14)] hover:bg-brand-hover",
        secondary:
          "border-line bg-surface text-ink shadow-xs hover:border-line-strong hover:bg-hover",
        ghost: "bg-transparent text-ink-2 hover:bg-hover hover:text-ink",
        danger: "bg-err-solid text-white hover:brightness-[.92]",
        "danger-soft": "border-err-border bg-err-bg text-err hover:brightness-[.97]",
        link: "h-auto! px-0! text-brand-text underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-7 rounded-sm px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        md: "h-[34px] px-3 text-sm",
        lg: "h-10 px-4 text-base",
        icon: "size-[34px] p-0",
        "icon-sm": "size-7 rounded-sm p-0 [&_svg:not([class*='size-'])]:size-3.5",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  }
)

function Button({
  className,
  variant,
  size,
  block,
  asChild = false,
  type = "button",
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
