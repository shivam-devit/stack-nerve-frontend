"use client";

import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { useLeaveGuard } from "@/components/app/navigation-guard";
import { Button } from "@/components/ui/button";
import { CredentialPanel } from "@/features/members/credential-panel";
import { apiRequest } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { InitialAdminCredential } from "@/lib/api/types";

/**
 * Issues a new temporary password for an organization's never-activated initial admin.
 * The backend allows this only while the organization has no active Organization Admin.
 */
export function ReissueInitialAdmin({ organizationId, organizationName }: { organizationId: string; organizationName: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<InitialAdminCredential | null>(null);
  const [shared, setShared] = useState(false);

  useLeaveGuard(Boolean(issued) && !shared, {
    title: "Leave without sharing the password?",
    body: "The temporary password can't be shown again. You would need to issue another one.",
  });

  async function reissue() {
    setBusy(true);
    setError(null);
    try {
      const result = await apiRequest<InitialAdminCredential>(
        "POST",
        `/api/v1/platform/organizations/${organizationId}/initial-admin/temporary-password`,
      );
      setShared(false);
      setIssued(result);
      setConfirming(false);
    } catch (caught) {
      setError(caught instanceof ApiError ? describeError(caught) : "Something went wrong. Try again.");
      if (caught instanceof ApiError && (caught.is("organization_has_active_admin") || caught.is("member_not_eligible"))) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (issued) {
    return (
      <CredentialPanel
        username={issued.member.username}
        recipient={issued.member.display_name}
        credential={issued.credential}
        shared={shared}
        onSharedChange={setShared}
        doneLabel="Done"
        onDone={() => {
          setIssued(null);
          router.refresh();
        }}
      />
    );
  }

  return (
    <>
      <Button onClick={() => setConfirming(true)}>
        <KeyRound aria-hidden />
        Reissue temporary password
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={(open) => {
          setConfirming(open);
          if (!open) setError(null);
        }}
        icon={KeyRound}
        tone="warn"
        title="Issue a new temporary password?"
        description={`For the initial Organization Admin of ${organizationName}, who hasn't activated their account yet.`}
        consequences={[
          { kind: "no", text: "The previous temporary password stops working immediately." },
          { kind: "info", text: "The new one is shown once, works once and expires after 24 hours." },
          { kind: "info", text: "Recorded in the audit log." },
        ]}
        confirmLabel="Issue new password"
        busy={busy}
        error={error}
        onConfirm={reissue}
      />
    </>
  );
}
