import { Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { AuthHeading } from "@/features/auth/auth-heading";

export const metadata: Metadata = { title: "Session ended" };
export const instant = false;

/** Copy from the approved Phase 2 design, one entry per reason the session clock reports. */
const REASONS = {
  absolute: {
    title: "Your session reached its 120-minute limit",
    body: "Sessions end 120 minutes after sign-in, whatever you are doing. Unsaved form input on the page was not sent.",
  },
  idle: {
    title: "You were signed out after 30 minutes of inactivity",
    body: "Sessions end when no request reaches StackNerve for 30 minutes.",
  },
  revoked: {
    title: "This session has ended",
    body: "You signed out from another session, a 4th sign-in replaced this oldest session (limit: 3), or an administrator ended it.",
  },
} as const;

export default async function SessionEndedPage({ searchParams }: PageProps<"/session-ended">) {
  const { reason } = await searchParams;
  const copy = reason === "absolute" ? REASONS.absolute : reason === "idle" ? REASONS.idle : REASONS.revoked;
  return (
    <>
      <AuthHeading icon={Clock} tone="warn" title={copy.title}>
        {copy.body}
      </AuthHeading>
      <Button asChild variant="primary" size="lg" block>
        <Link href="/login">Sign in again</Link>
      </Button>
    </>
  );
}
