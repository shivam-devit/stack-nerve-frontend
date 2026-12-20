import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "./card";

export function Metric({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <Card className="flex flex-col gap-1.5 p-4">
      <p className="flex items-center gap-1.5 text-xs font-[550] text-ink-3">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </p>
      <p className="text-2xl font-[650] tracking-[-0.02em] tabular-nums">{value}</p>
      {hint ? <p className="text-xs text-ink-3">{hint}</p> : null}
    </Card>
  );
}
