import * as React from "react"

import { cn } from "@/lib/utils"

const inputClass =
  "h-[34px] w-full min-w-0 rounded-md border border-line-strong bg-surface px-2.5 text-sm text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_var(--brand-ring)] focus:outline-none aria-invalid:border-err aria-invalid:shadow-[0_0_0_3px_color-mix(in_srgb,var(--err)_16%,transparent)] disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken disabled:text-ink-2 read-only:border-line read-only:bg-sunken read-only:text-ink-2"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(inputClass, className)} {...props} />
}

function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="select"
      className={cn(
        inputClass,
        "select-chevron appearance-none pr-8",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export { Input, NativeSelect, inputClass }
