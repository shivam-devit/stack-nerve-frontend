import {
  Building2,
  ChevronRight,
  Clock,
  Database,
  FolderKanban,
  History,
  Lock,
  ShieldCheck,
  Smartphone,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/app/logo";

const FEATURES: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Smartphone, title: "Two-step sign-in", text: "Password plus an authenticator code, every time." },
  { Icon: Clock, title: "Time-boxed sessions", text: "120 minutes at most, or 30 minutes idle." },
  { Icon: History, title: "Audited by default", text: "Every administrative action is recorded." },
];

const ENVIRONMENTS = [
  { label: "DEV", className: "border-[#34D399]/35 bg-[#34D399]/12 text-[#7EE2B8]" },
  { label: "UAT", className: "border-[#FBBF24]/35 bg-[#FBBF24]/12 text-[#F8D58A]" },
  { label: "PROD", className: "border-[#F87171]/40 bg-[#F87171]/14 text-[#FCA5A5]" },
];

const ROLES: { Icon: LucideIcon; name: string; text: string }[] = [
  { Icon: ShieldCheck, name: "Platform Super Admin", text: "Creates organizations · sees metadata only" },
  { Icon: UserCog, name: "Organization Admin", text: "Members, permissions and IP access" },
  { Icon: Users, name: "Developer", text: "Uses only what has been granted" },
];

const AUDIT = [
  { text: "Sign-in succeeded", dot: "bg-[#34D399]" },
  { text: "Permission granted", dot: "bg-[#34D399]" },
  { text: "Blocked by IP allowlist", dot: "bg-[#FBBF24]" },
];

const glass = "rounded-xl border border-white/12 bg-white/[0.06] shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)] backdrop-blur-md";

/** Decorative product illustration: shows how StackNerve is organized. Contains no real data. */
function ProductIllustration() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[560px] select-none">
      <div className={`${glass} p-4`}>
        <p className="text-2xs font-semibold tracking-[0.08em] text-[#8FA3C7] uppercase">Workspace context</p>
        <div className="mt-3 flex flex-wrap items-center gap-1 text-[12px] text-[#E2E8F3]">
          <span className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-1">
            <Building2 className="size-3.5 text-[#9DB4FF]" />
            Organization
          </span>
          <ChevronRight className="size-3.5 text-[#5E6E8C]" />
          <span className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-1">
            <FolderKanban className="size-3.5 text-[#9DB4FF]" />
            Project
          </span>
          <ChevronRight className="size-3.5 text-[#5E6E8C]" />
          <span className="flex gap-1">
            {ENVIRONMENTS.map((env) => (
              <span key={env.label} className={`mono rounded-md border px-1.5 py-1 text-[11px] font-semibold ${env.className}`}>
                {env.label}
              </span>
            ))}
          </span>
          <ChevronRight className="size-3.5 text-[#5E6E8C]" />
          <span className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-1">
            <Database className="size-3.5 text-[#9DB4FF]" />
            Database
          </span>
        </div>
        <p className="mt-3 text-xs text-[#9AABC8]">Every screen shows where you are, and what you&apos;re allowed to change.</p>
      </div>

      <div className="mt-3 grid grid-cols-[1.15fr_1fr] gap-3">
        <div className={`${glass} p-4`}>
          <p className="text-2xs font-semibold tracking-[0.08em] text-[#8FA3C7] uppercase">Fixed roles</p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {ROLES.map(({ Icon, name, text }) => (
              <li key={name} className="flex items-start gap-2.5">
                <span className="grid size-7 flex-none place-items-center rounded-md bg-gradient-to-br from-[#2F55E4]/60 to-[#6A35D9]/60 text-white">
                  <Icon className="size-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-[#EEF2F9]">{name}</span>
                  <span className="block text-[11px] leading-snug text-[#9AABC8]">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${glass} flex flex-col p-4`}>
          <p className="text-2xs font-semibold tracking-[0.08em] text-[#8FA3C7] uppercase">Audit trail</p>
          <ul className="mt-3 flex flex-col gap-2">
            {AUDIT.map((row) => (
              <li key={row.text} className="flex items-center gap-2 rounded-md border border-white/8 bg-black/15 px-2 py-1.5 text-[12px] text-[#DCE3EF]">
                <span className={`size-1.5 flex-none rounded-full ${row.dot}`} />
                {row.text}
              </li>
            ))}
          </ul>
          <p className="mt-auto flex items-center gap-1.5 pt-3 text-[11px] text-[#9AABC8]">
            <Lock className="size-3" />
            Metadata only · never SQL or record values
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="auth-art relative hidden flex-col gap-8 overflow-hidden p-10 text-[#E9EDF4] lg:sticky lg:top-0 lg:flex lg:h-dvh xl:p-12">
        <div className="relative z-[1] flex items-center justify-between gap-4">
          <Wordmark className="text-white" />
          <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#C9D5EA]">
            Multi-organization database workspace
          </span>
        </div>

        <div className="relative z-[1]">
          <h2 className="max-w-[480px] text-[38px] leading-[1.1] font-[680] tracking-[-0.03em] text-white">
            Database operations,{" "}
            <span className="bg-gradient-to-r from-[#9DB4FF] to-[#C4A8FF] bg-clip-text text-transparent">governed.</span>
          </h2>
          <p className="mt-3 max-w-[460px] text-[15px] text-[#AFC0DA]">
            One workspace for every organization, project and environment, with access you can explain and audit.
          </p>
        </div>

        <div className="relative z-[1] flex flex-1 items-center">
          <ProductIllustration />
        </div>

        <div className="relative z-[1] [@media(max-height:820px)]:hidden">
          <ul className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {FEATURES.map(({ Icon, title, text }) => (
              <li key={title}>
                <span className="grid size-8 place-items-center rounded-lg border border-white/12 bg-white/[0.07]">
                  <Icon className="size-4 text-[#C7D4F2]" aria-hidden />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#9AABC8]">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col bg-surface">
        <header className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-10">
          <Wordmark />
          <p className="text-right text-xs text-ink-3">
            Need an account? <span className="text-ink-2">Ask your Organization Admin.</span>
          </p>
        </header>
        <main className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="flex w-full max-w-[420px] flex-col gap-5">{children}</div>
        </main>
        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line-subtle px-6 py-4 text-xs text-ink-3 sm:px-10">
          <span className="flex items-center gap-1.5">
            <Lock className="size-3.5" aria-hidden />
            Protected by two-step verification
          </span>
          <span>Sessions end after 120 minutes · 30 minutes idle</span>
        </footer>
      </div>
    </div>
  );
}
