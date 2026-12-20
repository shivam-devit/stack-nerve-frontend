import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { AuthHeading } from "@/features/auth/auth-heading";

export const metadata: Metadata = { title: "Access denied" };

export default function AccessDeniedPage() {
  return (
    <>
      <AuthHeading icon={ShieldAlert} tone="err" title="Access isn't allowed from this network">
        Your account only allows sign-in from approved network addresses, and this connection isn&apos;t one of them.
      </AuthHeading>
      <div className="flex flex-col gap-1.5 rounded-md border border-line bg-panel px-3 py-2.5 text-sm text-ink-2">
        <p>
          <b className="text-ink">What you can do</b>
        </p>
        <p>Connect from an approved network (for example your office or VPN), or ask an Organization Admin to update your IP allowlist.</p>
      </div>
      <Button asChild size="lg" block>
        <Link href="/login">Back to sign in</Link>
      </Button>
    </>
  );
}
