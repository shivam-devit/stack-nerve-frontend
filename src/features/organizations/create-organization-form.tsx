"use client";

import { Building2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { describedBy, Field } from "@/components/app/field";
import { Notice } from "@/components/app/notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CredentialPanel } from "@/features/members/credential-panel";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { apiRequest, newIdempotencyKey } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { CreateOrganizationRequest, OrganizationCreated } from "@/lib/api/types";
import { displayNameError, SLUG_PATTERN, slugify, usernameError } from "@/lib/validation";

type Values = { name: string; slug: string; adminName: string; adminUsername: string };
const EMPTY: Values = { name: "", slug: "", adminName: "", adminUsername: "" };

function validate(values: Values): Partial<Record<keyof Values, string>> {
  return {
    name: !values.name.trim() ? "Enter the organization name." : values.name.trim().length > 200 ? "Use 200 characters or fewer." : undefined,
    slug: !values.slug
      ? "Enter a slug."
      : !SLUG_PATTERN.test(values.slug)
        ? "2–63 characters: lowercase letters, numbers and dashes, starting with a letter or number."
        : undefined,
    adminName: displayNameError(values.adminName),
    adminUsername: usernameError(values.adminUsername),
  };
}

export function CreateOrganizationForm() {
  const router = useRouter();
  const [values, setValues] = useState<Values>(EMPTY);
  const [slugEdited, setSlugEdited] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const [created, setCreated] = useState<OrganizationCreated | null>(null);

  const dirty = !created && Object.values(values).some((value) => value !== "");
  useUnsavedChanges(dirty);

  const errors = submitted ? validate(values) : {};
  const fieldError = (key: keyof Values) => serverErrors[key] ?? errors[key];

  function update(key: keyof Values, value: string) {
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === "name" && !slugEdited) next.slug = slugify(value);
      return next;
    });
    setServerErrors((current) => ({ ...current, [key]: undefined }));
    // A changed request needs a new idempotency key.
    setIdempotencyKey(newIdempotencyKey());
  }

  function review(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    setError(null);
    if (Object.values(validate(values)).some(Boolean)) return;
    setConfirming(true);
  }

  async function create() {
    setBusy(true);
    setError(null);
    const body: CreateOrganizationRequest = {
      name: values.name.trim(),
      slug: values.slug,
      initial_admin: { username: values.adminUsername, display_name: values.adminName.trim() },
    };
    try {
      const result = await apiRequest<OrganizationCreated>("POST", "/api/v1/platform/organizations", { body, idempotencyKey });
      setConfirming(false);
      setCreated(result);
      setValues(EMPTY);
    } catch (caught) {
      const apiError = caught instanceof ApiError ? caught : null;
      if (apiError?.is("organization_slug_taken")) setServerErrors({ slug: describeError(apiError) });
      if (apiError?.is("username_taken")) setServerErrors({ adminUsername: describeError(apiError) });
      if (apiError?.is("validation_failed")) {
        setServerErrors({
          name: apiError.fieldError("name"),
          slug: apiError.fieldError("slug"),
          adminName: apiError.fieldError("initial_admin.display_name"),
          adminUsername: apiError.fieldError("initial_admin.username"),
        });
      }
      setError(apiError ? describeError(apiError) : "Something went wrong. Try again.");
      if (apiError && !apiError.is("idempotent_request_already_processed")) setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    return (
      <div className="flex max-w-[640px] flex-col gap-4">
        <Notice tone="ok" title={`${created.organization.name} created`} role="status">
          <span className="text-current">
            The initial Organization Admin <span className="mono">{created.initial_admin.username}</span> is pending activation.
          </span>
        </Notice>
        <CredentialPanel
          username={created.initial_admin.username}
          credential={created.credential}
          doneLabel="Done, go to organization"
          onDone={() => {
            const id = created.organization.id;
            setCreated(null);
            router.push(`/platform/organizations/${id}`);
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
        <CardHeader title="Organization" description="The customer or team that will use StackNerve." />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field id="org-name" label="Name" required error={fieldError("name")}>
            <Input id="org-name" maxLength={200} value={values.name} onChange={(e) => update("name", e.target.value)} {...describedBy("org-name", fieldError("name"))} />
          </Field>
          <Field id="org-slug" label="Slug" required hint="Unique identifier, e.g. example-pharmacy-council." error={fieldError("slug")}>
            <Input
              id="org-slug"
              className="mono"
              maxLength={63}
              spellCheck={false}
              value={values.slug}
              onChange={(e) => {
                setSlugEdited(true);
                update("slug", e.target.value.toLowerCase());
              }}
              {...describedBy("org-slug", fieldError("slug"), true)}
            />
          </Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Initial Organization Admin" description="They activate the account, then manage members, permissions and IP access." />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field id="admin-name" label="Display name" required error={fieldError("adminName")}>
            <Input id="admin-name" maxLength={100} value={values.adminName} onChange={(e) => update("adminName", e.target.value)} {...describedBy("admin-name", fieldError("adminName"))} />
          </Field>
          <Field id="admin-username" label="Username" required hint="Used to sign in. Lowercase." error={fieldError("adminUsername")}>
            <Input
              id="admin-username"
              className="mono"
              maxLength={64}
              autoCapitalize="none"
              spellCheck={false}
              value={values.adminUsername}
              onChange={(e) => update("adminUsername", e.target.value.toLowerCase())}
              {...describedBy("admin-username", fieldError("adminUsername"), true)}
            />
          </Field>
        </CardBody>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary">
          Review and create
        </Button>
        <Button asChild>
          <Link href="/platform/organizations">Cancel</Link>
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        icon={Building2}
        title={`Create ${values.name.trim() || "organization"}?`}
        description={<span className="mono">{values.slug}</span>}
        consequences={[
          { kind: "info", text: <>Creates the organization and the Organization Admin <span className="mono">{values.adminUsername}</span>.</> },
          { kind: "info", text: "Shows a one-time temporary password for you to share securely." },
          { kind: "no", text: "You won't be able to manage this organization's members afterwards; that belongs to its admins." },
        ]}
        confirmLabel="Create organization"
        busy={busy}
        error={confirming ? error : null}
        onConfirm={create}
      />
    </form>
  );
}

