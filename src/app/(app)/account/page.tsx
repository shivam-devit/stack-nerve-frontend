import { MonitorSmartphone } from "lucide-react";
import type { Metadata } from "next";
import { cache, Suspense } from "react";

import { Card, CardBody, CardHeader } from "@/components/app/card";
import { EmptyState } from "@/components/app/empty-state";
import { PageFrame } from "@/components/app/page-frame";
import { PageHeader } from "@/components/app/page-header";
import { ApiErrorState } from "@/components/app/states";
import { TableSkeleton } from "@/components/app/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { SessionCard } from "@/features/auth/session-card";
import { SessionsList } from "@/features/auth/sessions-list";
import { tryServerGet } from "@/lib/api/server";
import type { SessionList } from "@/lib/api/types";
import { loadSession, ROLE_HOME } from "@/lib/session";

// Signed-in pages render per request behind the server session check.
export const instant = false;

export const metadata: Metadata = { title: "Session & security" };

/** Concurrent-session limit stated by the API contract. */
const MAX_SESSIONS = 3;

/** One request per render, shared by the count badge and the table. */
const loadSessions = cache(() => tryServerGet<SessionList>("/api/v1/auth/sessions"));

async function SignInSecurity() {
  const state = await loadSession();
  if (state.kind !== "ok") return null;
  const { user } = state.session;
  const lostPhone =
    user.role === "PLATFORM_SUPER_ADMIN"
      ? "Use one of your recovery codes to sign in."
      : "Use one of your recovery codes to sign in, or ask an Organization Admin to reset your authenticator.";
  return (
    <dl className="kv">
      <dt>Username</dt>
      <dd className="mono">{user.username}</dd>
      <dt>Second factor</dt>
      <dd>
        Google Authenticator <Badge tone="ok">Required</Badge>
      </dd>
      <dt>Recovery codes</dt>
      <dd>10 issued at setup, each works once. StackNerve can&apos;t show them again.</dd>
      <dt>Lost your phone?</dt>
      <dd>{lostPhone}</dd>
    </dl>
  );
}

async function Sessions() {
  const result = await loadSessions();
  if (!result.ok) return <ApiErrorState error={result.error} retryHref="/account" what="your sessions" />;
  if (!result.data.items.length) return <EmptyState icon={MonitorSmartphone} title="No active sessions" />;
  return <SessionsList sessions={result.data.items} />;
}

async function SessionCount() {
  const result = await loadSessions();
  if (!result.ok) return null;
  return (
    <Badge tone="neutral">
      {result.data.items.length} of {MAX_SESSIONS}
    </Badge>
  );
}

async function Frame({ children }: { children: React.ReactNode }) {
  const state = await loadSession();
  const home = state.kind === "ok" ? ROLE_HOME[state.session.user.role] : "/";
  const scope = state.kind === "ok" && state.session.user.role === "PLATFORM_SUPER_ADMIN" ? "Platform" : "Organization";
  return <PageFrame crumbs={[{ label: scope, href: home }, { label: "Session & security" }]}>{children}</PageFrame>;
}

export default function AccountPage() {
  return (
    <Suspense>
      <Frame>
        <PageHeader
          title="Session & security"
          description="Your sign-in sessions. At most 3 can be active at once; a 4th sign-in ends the oldest."
        />
        <div className="grid gap-4 xl:grid-cols-2">
          <SessionCard />
          <Card>
            <CardHeader title="Sign-in security" />
            <CardBody>
              <Suspense fallback={<div className="skel w-2/3" />}>
                <SignInSecurity />
              </Suspense>
            </CardBody>
          </Card>
        </div>
        <Card>
          <CardHeader
            title="Active sessions"
            actions={
              <Suspense>
                <SessionCount />
              </Suspense>
            }
          />
          <Suspense fallback={<TableSkeleton columns={5} rows={2} />}>
            <Sessions />
          </Suspense>
        </Card>
      </Frame>
    </Suspense>
  );
}
