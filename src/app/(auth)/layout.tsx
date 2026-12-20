import { Clock, History, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/app/logo";

const POINTS = [
  { Icon: ShieldCheck, text: "Two-step verification for every account" },
  { Icon: Clock, text: "30-minute idle timeout, 3 sessions at most" },
  { Icon: History, text: "Tamper-evident audit history" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="auth-art relative hidden flex-col overflow-hidden p-12 text-[#E9EDF4] lg:flex">
        <div className="relative z-[1]">
          <Wordmark className="text-white" />
        </div>
        <div className="relative z-[1] mt-auto">
          <p className="max-w-[440px] text-[34px] leading-[1.15] font-[650] tracking-[-0.025em] text-white">Database operations, governed.</p>
          <p className="mt-3 max-w-[420px] text-[#AFC0DA]">
            Every sign-in uses a password and an authenticator code. Sessions last at most 120 minutes.
          </p>
          <ul className="mt-7 flex flex-col gap-3">
            {POINTS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-[#D6DEEB]">
                <span className="grid size-7 place-items-center rounded-md border border-white/12 bg-white/8">
                  <Icon className="size-3.5" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex items-center justify-center bg-surface px-6 py-10">
        <div className="flex w-full max-w-[420px] flex-col gap-5">
          <Wordmark className="lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
