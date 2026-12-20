import Link from "next/link";

import { cn } from "@/lib/utils";

export function SectionTabs({ label, items }: { label: string; items: Array<{ href: string; label: string; active: boolean }> }) {
  return (
    <nav aria-label={label} className="flex gap-[18px] overflow-x-auto border-b border-line">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "relative inline-flex h-10 items-center px-0.5 text-sm font-[550] whitespace-nowrap no-underline",
            item.active ? "text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand" : "text-ink-3 hover:text-ink",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
