"use client";

import { CircleCheck, Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { describedBy, Field } from "@/components/app/field";
import { useLeaveGuard } from "@/components/app/navigation-guard";
import { Notice } from "@/components/app/notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CredentialPanel } from "@/features/members/credential-panel";
import { apiRequest, newIdempotencyKey } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { CreateOrganizationRequest, OrganizationCreated } from "@/lib/api/types";
import { displayNameError, SLUG_PATTERN, slugify, usernameError } from "@/lib/validation";

type Values = { name: string; slug: string; adminName: string; adminUsername: string };
type Errors = Partial<Record<keyof Values, string>>;
const EMPTY: Values = { name: "", slug: "", adminName: "", adminUsername: "" };

function validate(values: Values): Errors {
  const errors: Errors = {
    name: !values.name.trim() ? "Enter a name" : values.name.trim().length > 200 ? "Use 200 characters or fewer" : undefined,
    slug: SLUG_PATTERN.test(values.slug) ? undefined : "Lowercase letters, digits and hyphens, 2–63 characters, starting with a letter or digit",
    adminUsername: usernameError(values.adminUsername),
    adminName: displayNameError(values.adminName),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, value]) => value)) as Errors;
}

function StepTitle({ number, children }: { number: number; children: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid size-5 place-items-center rounded-full bg-brand-subtle text-2xs font-bold text-brand-text">{number}</span>
      {children}
    </span>
  );
}

export function CreateOrganizationForm() {
  const router = useRouter();
  const [values, setValues] = useState<Values>(EMPTY);
  const [slugEdited, setSlugEdited] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // One key per distinct input: retries of the same request reuse it, so a lost response can't create twice.
  const idempotency = useRef<{ key: string; body: string } | null>(null);
  const [created, setCreated] = useState<OrganizationCreated | null>(null);
  const [shared, setShared] = useState(false);

  const dirty = Object.values(values).some((value) => value !== "");
  useLeaveGuard(created ? !shared : dirty, created
    ? { title: "Leave without sharing the password?", body: "The temporary password can't be shown again. If it's lost, issue a new one from the organization's page." }
    : { title: "Discard this organization?", body: "Nothing has been created yet. What you've entered will be lost." });

  function update(key: keyof Values, value: string) {
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === "name" && !slugEdited) next.slug = slugify(value);
      return next;
    });
    setErrors((current) => ({ ...current, [key]: undefined, ...(key === "name" && !slugEdited ? { slug: undefined } : {}) }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => event.currentTarget?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const body: CreateOrganizationRequest = {
      name: values.name.trim(),
      slug: values.slug,
      initial_admin: { username: values.adminUsername, display_name: values.adminName.trim() },
    };
    const serialized = JSON.stringify(body);
    if (idempotency.current?.body !== serialized) idempotency.current = { key: newIdempotencyKey(), body: serialized };

    setBusy(true);
    try {
      const result = await apiRequest<OrganizationCreated>("POST", "/api/v1/platform/organizations", { body, idempotencyKey: idempotency.current.key });
      idempotency.current = null;
      setValues(EMPTY);
      setShared(false);
      setCreated(result);
    } catch (caught) {
      const apiError = caught instanceof ApiError ? caught : null;
      if (apiError?.is("organization_slug_taken")) setErrors({ slug: "An organization with this identifier already exists" });
      else if (apiError?.is("username_taken")) setErrors({ adminUsername: "This username is already taken on the platform" });
      else if (apiError?.is("validation_failed")) {
        setErrors({
          name: apiError.fieldError("name"),
          slug: apiError.fieldError("slug"),
          adminName: apiError.fieldError("initial_admin.display_name"),
          adminUsername: apiError.fieldError("initial_admin.username"),
        });
      } else {
        setFormError(apiError ? describeError(apiError) : "Something went wrong. Nothing was created; you can safely try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    const { organization, initial_admin: admin } = created;
    return (
      <div className="flex max-w-[640px] flex-col gap-4">
        <Notice tone="ok" title={`${organization.name} is ready`} role="status">
          <span className="text-current">
            <span className="mono">{admin.username}</span> is its Organization Admin, pending activation.
          </span>
        </Notice>
        <CredentialPanel
          username={admin.username}
          recipient={admin.display_name}
          credential={created.credential}
          shared={shared}
          onSharedChange={setShared}
          doneLabel="Done"
          onDone={() => {
            setCreated(null);
            router.push(`/platform/organizations/${organization.id}`);
          }}
        />
        <Notice tone="info">
          If the password is lost or expires before activation, you can issue a new one from the organization&apos;s page.
        </Notice>
      </div>
    );
  }

  const error = (key: keyof Values) => errors[key];
  return (
    <form noValidate onSubmit={submit} className="flex max-w-[720px] flex-col gap-4">
      {formError ? (
        <Notice tone="err" title="Nothing was created" role="alert">
          <span className="text-current">{formError} You can safely try again.</span>
        </Notice>
      ) : null}
      <Card>
        <CardHeader title={<StepTitle number={1}>Organization</StepTitle>} description="The customer or team that will use StackNerve." />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field id="org-name" label="Name" required hint="1–200 characters" error={error("name")}>
            <Input id="org-name" maxLength={200} value={values.name} onChange={(e) => update("name", e.target.value)} {...describedBy("org-name", error("name"), true)} />
          </Field>
          <Field id="org-slug" label="Identifier" required hint="Lowercase, 2–63 characters. Can't be changed later." error={error("slug")}>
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
              {...describedBy("org-slug", error("slug"), true)}
            />
          </Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={<StepTitle number={2}>Initial Organization Admin</StepTitle>} description="They activate the account and run the organization." />
        <CardBody className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="admin-username" label="Username" required hint="Used to sign in. Lowercase." error={error("adminUsername")}>
              <Input
                id="admin-username"
                className="mono"
                maxLength={64}
                autoCapitalize="none"
                spellCheck={false}
                value={values.adminUsername}
                onChange={(e) => update("adminUsername", e.target.value.toLowerCase())}
                {...describedBy("admin-username", error("adminUsername"), true)}
              />
            </Field>
            <Field id="admin-name" label="Display name" required error={error("adminName")}>
              <Input id="admin-name" maxLength={100} value={values.adminName} onChange={(e) => update("adminName", e.target.value)} {...describedBy("admin-name", error("adminName"))} />
            </Field>
          </div>
          <div className="flex items-start gap-2.5 rounded-md border border-brand/25 bg-brand-subtle px-3 py-2.5 text-sm text-brand-text">
            <Info className="mt-0.5 size-4 flex-none" aria-hidden />
            <p>
              StackNerve doesn&apos;t send email. After creating, you&apos;ll see a one-time temporary password, valid for 24 hours, to share
              with this person yourself.
            </p>
          </div>
        </CardBody>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? "Creating…" : (
            <>
              <CircleCheck aria-hidden />
              Create organization
            </>
          )}
        </Button>
        <Button asChild>
          <Link href="/platform/organizations">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
