import { KeyRound, Lock, MonitorSmartphone, Smartphone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { SessionsList } from "@/features/auth/sessions-list";
import { tryServerGet } from "@/lib/api/server";
import type { SessionList } from "@/lib/api/types";
import { loadOwnOrganization, loadSession, ROLE_HOME, ROLE_LABEL } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Account & Security" };

/** Concurrent-session limit stated by the API contract. */
const MAX_SESSIONS = 3;

async function Profile() {
  const [state, organization] = await Promise.all([loadSession(), loadOwnOrganization()]);
  if (state.kind !== "ok") return null;
  const { user } = state.session;
  return (
    <dl className="kv">
      <dt>Username</dt>
      <dd className="mono">{user.username}</dd>
      <dt>Display name</dt>
      <dd>{user.display_name}</dd>
      <dt>Role</dt>
      <dd>{ROLE_LABEL[user.role]}</dd>
      <dt>Scope</dt>
      <dd>{user.role === "PLATFORM_SUPER_ADMIN" ? "StackNerve Platform" : (organization?.name ?? "Your organization")}</dd>
    </dl>
  );
}

async function Sessions() {
  const result = await tryServerGet<SessionList>("/api/v1/auth/sessions");
  if (!result.ok) return <ApiErrorState error={result.error} retryHref="/account" what="your sessions" />;
  if (!result.data.items.length) return <EmptyState icon={MonitorSmartphone} title="No active sessions" />;
  const used = result.data.items.length;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-line-subtle px-4 py-3">
        <p className="text-sm text-ink-2">
          <b className="text-ink">
            {used} of {MAX_SESSIONS}
          </b>{" "}
          concurrent sessions in use
        </p>
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: MAX_SESSIONS }, (_, index) => (
            <span key={index} className={`h-1.5 w-6 rounded-full ${index < used ? "bg-brand" : "bg-line"}`} />
          ))}
        </span>
      </div>
      <SessionsList sessions={result.data.items} />
    </>
  );
}

async function Crumbs({ children }: { children: React.ReactNode }) {
  const state = await loadSession();
  const home = state.kind === "ok" ? ROLE_HOME[state.session.user.role] : "/";
  return <PageFrame crumbs={[{ label: "Home", href: home }, { label: "Account & Security" }]}>{children}</PageFrame>;
}

export default function AccountPage() {
  return (
    <Suspense>
      <Crumbs>
        <PageHeader title="Account & Security" description="Your profile, two-step verification and active sessions." />
        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader title="Profile" />
            <CardBody>
              <Suspense fallback={<div className="skel w-2/3" />}>
                <Profile />
              </Suspense>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Sign-in security" />
            <CardBody className="flex flex-col gap-3 text-sm">
              <div className="flex items-center gap-3">
                <Smartphone className="size-4 flex-none" aria-hidden />
                <div className="flex-1">
                  <p className="font-semibold">Authenticator app</p>
                  <p className="text-xs text-ink-3">Required for every sign-in</p>
                </div>
                <Badge tone="ok">Active</Badge>
              </div>
              <div className="flex items-center gap-3">
                <KeyRound className="size-4 flex-none" aria-hidden />
                <div className="flex-1">
                  <p className="font-semibold">Recovery codes</p>
                  <p className="text-xs text-ink-3">Shown once at setup. Lost them? An Organization Admin can reset two-step verification.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Lock className="size-4 flex-none" aria-hidden />
                <div className="flex-1">
                  <p className="font-semibold">Password</p>
                  <p className="text-xs text-ink-3">Self-service password change isn&apos;t in the API contract yet.</p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
        <Card>
          <CardHeader title="Active sessions" description="Up to 3 at once · 120 min each · ends after 30 min idle. A 4th sign-in ends the oldest." />
          <Suspense fallback={<TableSkeleton columns={5} rows={2} />}>
            <Sessions />
          </Suspense>
        </Card>
      </Crumbs>
    </Suspense>
  );
}
