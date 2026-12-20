"use client";

import { UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { describedBy, Field } from "@/components/app/field";
import { Notice } from "@/components/app/notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { apiRequest, newIdempotencyKey } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { CreateMemberRequest, MemberCreated, OrganizationRole } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { displayNameError, usernameError } from "@/lib/validation";

import { CredentialPanel } from "./credential-panel";

type Access = NonNullable<CreateMemberRequest["initial_access"]>;

function Choice({ name, value, checked, disabled, onChange, title, children }: { name: string; value: string; checked: boolean; disabled?: boolean; onChange: () => void; title: string; children: ReactNode }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-lg border-[1.5px] border-line bg-surface p-3.5 hover:border-line-strong",
        checked && "border-brand bg-selected hover:border-brand",
        disabled && "cursor-not-allowed opacity-55 hover:border-line",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} className="mt-[3px] accent-[var(--brand)]" />
      <span>
        <b className="block text-sm font-semibold">{title}</b>
        <span className="text-xs text-ink-2">{children}</span>
      </span>
    </label>
  );
}

export function CreateMemberForm({ canCreateAdmin }: { canCreateAdmin: boolean }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<OrganizationRole>("DEVELOPER");
  const [access, setAccess] = useState<Access>("enabled");
  const [submitted, setSubmitted] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<{ displayName?: string; username?: string }>({});
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const [created, setCreated] = useState<MemberCreated | null>(null);

  useUnsavedChanges(!created && (displayName !== "" || username !== ""));

  const nameError = serverErrors.displayName ?? (submitted ? displayNameError(displayName) : undefined);
  const userError = serverErrors.username ?? (submitted ? usernameError(username) : undefined);

  function changed() {
    setIdempotencyKey(newIdempotencyKey());
    setServerErrors({});
  }

  function review(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    setError(null);
    if (displayNameError(displayName) || usernameError(username)) return;
    setConfirming(true);
  }

  async function create() {
    setBusy(true);
    setError(null);
    const body: CreateMemberRequest = { username, display_name: displayName.trim(), role, initial_access: access };
    try {
      const result = await apiRequest<MemberCreated>("POST", "/api/v1/organization/members", { body, idempotencyKey });
      setConfirming(false);
      setCreated(result);
      setDisplayName("");
      setUsername("");
    } catch (caught) {
      const apiError = caught instanceof ApiError ? caught : null;
      if (apiError?.is("username_taken")) setServerErrors({ username: describeError(apiError) });
      if (apiError?.is("validation_failed")) setServerErrors({ displayName: apiError.fieldError("display_name"), username: apiError.fieldError("username") });
      setError(apiError ? describeError(apiError) : "Something went wrong. Try again.");
      if (apiError && !apiError.is("idempotent_request_already_processed")) setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    const { member } = created;
    return (
      <div className="flex max-w-[640px] flex-col gap-4">
        <Notice tone="ok" title={`${member.display_name} added`} role="status">
          <span className="text-current">
            {member.status === "suspended"
              ? "The account was created suspended. Reinstate it when they should be able to sign in."
              : "They're pending activation until their first sign-in."}
          </span>
        </Notice>
        <CredentialPanel
          username={member.username}
          credential={created.credential}
          doneLabel="Done, set up their access"
          onDone={() => {
            const id = member.id;
            setCreated(null);
            router.push(`/organization/members/${id}`);
          }}
        />
      </div>
    );
  }

  return (
    <form noValidate onSubmit={review} className="flex max-w-[720px] flex-col gap-4">
      {error && !confirming ? (
        <Notice tone="err" role="alert">
          <span className="text-current">{error}</span>
        </Notice>
      ) : null}
      <Card>
        <CardHeader title="Person" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field id="member-name" label="Display name" required error={nameError}>
            <Input id="member-name" maxLength={100} value={displayName} onChange={(e) => { setDisplayName(e.target.value); changed(); }} {...describedBy("member-name", nameError)} />
          </Field>
          <Field id="member-username" label="Username" required hint="Used to sign in. Lowercase, unique across StackNerve." error={userError}>
            <Input
              id="member-username"
              className="mono"
              maxLength={64}
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => { setUsername(e.target.value.toLowerCase()); changed(); }}
              {...describedBy("member-username", userError, true)}
            />
          </Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Role" description="Platform Super Admin can't be assigned here." />
        <CardBody className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Role">
          <Choice name="role" value="DEVELOPER" checked={role === "DEVELOPER"} onChange={() => { setRole("DEVELOPER"); changed(); }} title="Developer">
            Signs in and uses what you grant them. Can&apos;t manage members.
          </Choice>
          <Choice name="role" value="ORGANIZATION_ADMIN" checked={role === "ORGANIZATION_ADMIN"} disabled={!canCreateAdmin} onChange={() => { setRole("ORGANIZATION_ADMIN"); changed(); }} title="Organization Admin">
            {canCreateAdmin ? "Manages members, permissions, IP access and audit for this organization." : "Your account can't create Organization Admins."}
          </Choice>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Initial access" />
        <CardBody className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Initial access">
          <Choice name="access" value="enabled" checked={access === "enabled"} onChange={() => { setAccess("enabled"); changed(); }} title="Can activate now">
            They can sign in with the temporary password straight away.
          </Choice>
          <Choice name="access" value="suspended" checked={access === "suspended"} onChange={() => { setAccess("suspended"); changed(); }} title="Create suspended">
            Prepare the account now; reinstate it when they should sign in.
          </Choice>
        </CardBody>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary">Review and add member</Button>
        <Button asChild>
          <Link href="/organization/members">Cancel</Link>
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        icon={UserPlus}
        title={`Add ${displayName.trim() || "member"} as ${role === "ORGANIZATION_ADMIN" ? "an Organization Admin" : "a Developer"}?`}
        description={<span className="mono">{username}</span>}
        consequences={[
          { kind: "info", text: "Shows a one-time temporary password for you to share securely." },
          role === "ORGANIZATION_ADMIN"
            ? { kind: "yes", text: "They'll be able to manage every member, permission and IP allowlist in this organization." }
            : { kind: "no", text: "They start with no database permissions. You grant bundles afterwards." },
          { kind: "info", text: access === "suspended" ? "The account starts suspended." : "They can activate it immediately." },
        ]}
        confirmLabel="Add member"
        busy={busy}
        error={confirming ? error : null}
        onConfirm={create}
      />
    </form>
  );
}
