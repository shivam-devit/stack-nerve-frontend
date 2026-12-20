"use client";

import { Clock } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { countdown, useSessionCountdown } from "@/components/app/session-clock";
import { cn } from "@/lib/utils";

/** "Your session" card with live countdowns. Display only: it never extends the session. */
export function SessionCard() {
  const { absoluteLeftMs, idleLeftMs, low } = useSessionCountdown();
  return (
    <Card>
      <CardHeader title="Your session" />
      <CardBody className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3" role="timer" aria-label="Session time left">
          <div className={cn("flex flex-col gap-1 rounded-md border p-3", low ? "border-warn-border bg-warn-bg" : "border-line-subtle bg-panel")}>
            <span className="flex items-center gap-1.5 text-xs text-ink-3">
              <Clock className="size-3.5" aria-hidden />
              Ends at the latest in
            </span>
            <b className={cn("text-xl font-[650] tabular-nums", low && "text-warn")}>{countdown(absoluteLeftMs)}</b>
          </div>
          <div className="flex flex-col gap-1 rounded-md border border-line-subtle bg-panel p-3">
            <span className="text-xs text-ink-3">Idle sign-out in</span>
            <b className="text-xl font-[650] tabular-nums">{countdown(idleLeftMs)}</b>
          </div>
        </div>
        <p className="text-xs text-ink-3">
          Sessions last at most 120 minutes after sign-in, whatever you are doing. Any request to StackNerve resets the 30-minute idle
          timer, but never the 120-minute limit.
        </p>
      </CardBody>
    </Card>
  );
}
