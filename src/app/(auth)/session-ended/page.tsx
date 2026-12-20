import { Clock, LogOut, PauseCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { AuthHeading } from "@/features/auth/auth-heading";

export const metadata: Metadata = { title: "Session ended" };
export const instant = false;

const REASONS = {
  expired: {
    icon: Clock,
    title: "Your session ended",
    body: "Sessions last 120 minutes from sign-in and can't be extended. Sign in again to continue.",
  },
  idle: {
    icon: PauseCircle,
    title: "Signed out after 30 minutes idle",
    body: "For security, StackNerve signs you out when there's no activity for 30 minutes. Sign in again to continue.",
  },
  default: {
    icon: LogOut,
    title: "You're signed out",
    body: "Your session ended. It may have expired, been signed out from another device, or been ended by an administrator.",
  },
} as const;

export default async function SessionEndedPage({ searchParams }: PageProps<"/session-ended">) {
  const { reason } = await searchParams;
  const copy = reason === "expired" ? REASONS.expired : reason === "idle" ? REASONS.idle : REASONS.default;
  return (
    <>
      <AuthHeading icon={copy.icon} tone="warn" title={copy.title}>
        {copy.body}
      </AuthHeading>
      <p className="rounded-md border border-line bg-panel px-3 py-2.5 text-sm text-ink-2">
        Anything you hadn&apos;t saved wasn&apos;t sent. Changes you had already applied are kept.
      </p>
      <Button asChild variant="primary" size="lg" block>
        <Link href="/login">Sign in again</Link>
      </Button>
    </>
  );
}
