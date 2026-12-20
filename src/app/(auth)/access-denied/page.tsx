import { Globe } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Notice } from "@/components/app/notice";
import { Button } from "@/components/ui/button";
import { AuthHeading } from "@/features/auth/auth-heading";

export const metadata: Metadata = { title: "Network not allowed" };

/**
 * Shown for 403 ip_not_allowed. The problem document carries no source address, so unlike the
 * prototype this screen can't repeat it back to the user.
 */
export default function AccessDeniedPage() {
  return (
    <>
      <AuthHeading icon={Globe} tone="err" title="Your network isn't allowed">
        Your account may only be used from approved IP addresses, and this request came from a different one. The attempt was recorded in
        the audit log.
      </AuthHeading>
      <Notice tone="neutral">If your network changed, ask an Organization Admin to update your IP allowlist.</Notice>
      <Button asChild size="lg" block>
        <Link href="/login">Back to sign in</Link>
      </Button>
    </>
  );
}
