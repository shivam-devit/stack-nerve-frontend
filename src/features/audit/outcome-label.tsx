import { CircleAlert, CircleCheck, CircleSlash } from "lucide-react";

export function OutcomeLabel({ outcome }: { outcome: string }) {
  if (outcome === "success")
    return (
      <span className="inline-flex items-center gap-1.5 font-[550] text-ok">
        <CircleCheck className="size-3.5" aria-hidden />
        Success
      </span>
    );
  if (outcome === "denied")
    return (
      <span className="inline-flex items-center gap-1.5 font-[550] text-warn">
        <CircleSlash className="size-3.5" aria-hidden />
        Denied
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 font-[550] text-err">
      <CircleAlert className="size-3.5" aria-hidden />
      {outcome === "cancelled" ? "Cancelled" : "Failure"}
    </span>
  );
}
