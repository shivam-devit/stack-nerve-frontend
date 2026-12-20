import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("logo-mark grid size-7 flex-none place-items-center rounded-md text-white", className)} aria-hidden>
      <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5.5" rx="7" ry="2.6" />
        <path d="M5 5.5v5.5c0 1.4 3.1 2.6 7 2.6" />
        <path d="M19 5.5V9" />
        <circle cx="17.5" cy="15.5" r="2" />
        <path d="M12 13.6V18c0 1.4 1.6 2.2 3.2 2.2h.8M17.5 17.5v3" />
      </svg>
    </span>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[15px] font-bold tracking-[-0.02em]">StackNerve</span>
    </span>
  );
}
