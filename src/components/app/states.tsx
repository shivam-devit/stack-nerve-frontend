import { CloudOff, Lock, SearchX, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ApiError, describeError } from "@/lib/api/problem";
import type { Role } from "@/lib/api/types";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/session";

import { EmptyState } from "./empty-state";

/** Renders a backend failure truthfully. Never substitutes sample data. */
export function ApiErrorState({ error, retryHref, what }: { error: ApiError; retryHref?: string; what?: string }) {
  if (error.is("forbidden")) {
    return (
      <EmptyState icon={Lock} title="You don't have permission to view this">
        The server refused this request for your account. Ask an Organization Admin if you need access.
      </EmptyState>
    );
  }
  if (error.is("not_found")) {
    return (
      <EmptyState icon={SearchX} title="Not found">
        This item doesn&apos;t exist, or it isn&apos;t visible to you.
      </EmptyState>
    );
  }
  const unreachable = error.is("api_unreachable");
  return (
    <EmptyState
      icon={unreachable ? CloudOff : TriangleAlert}
      tone="err"
      title={unreachable ? "Can't reach the StackNerve API" : `Couldn't load ${what ?? "this"}`}
      action={
        retryHref ? (
          <Button asChild size="sm">
            <Link href={retryHref}>Try again</Link>
          </Button>
        ) : null
      }
    >
      {describeError(error)}
      {error.status ? <span className="mono mt-2 block text-2xs! text-ink-3">HTTP {error.status} · {error.code}</span> : null}
    </EmptyState>
  );
}

export function ForbiddenState({ allowed, current }: { allowed: Role; current: Role }) {
  const auditHref = current === "ORGANIZATION_ADMIN" ? "/organization/audit" : current === "PLATFORM_SUPER_ADMIN" ? "/platform/audit" : null;
  return (
    <EmptyState
      icon={Lock}
      tone="err"
      headingLevel={1}
      className="py-20"
      title="You don't have access to this page"
      action={
        <div className="flex flex-wrap justify-center gap-2">
          {auditHref ? (
            <Button asChild size="sm" variant="primary">
              <Link href={auditHref}>{current === "ORGANIZATION_ADMIN" ? "Open your organization's audit" : "Open platform audit"}</Link>
            </Button>
          ) : null}
          <Button asChild size="sm" variant={auditHref ? "secondary" : "primary"}>
            <Link href={ROLE_HOME[current]}>Go to overview</Link>
          </Button>
        </div>
      }
    >
      This page is for {ROLE_LABEL[allowed]}s. You&apos;re signed in as {current === "ORGANIZATION_ADMIN" ? "an" : "a"} {ROLE_LABEL[current]}, so
      the server refuses these requests (403 forbidden). This page only explains it.
    </EmptyState>
  );
}

export function ServiceUnavailable() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas p-6">
      <div className="w-full max-w-[460px] rounded-xl border border-line bg-surface shadow-sm">
        <EmptyState
          icon={CloudOff}
          tone="err"
          headingLevel={1}
          title="StackNerve is temporarily unavailable"
          action={
            <Button asChild size="sm" variant="primary">
              <Link href="/">Try again</Link>
            </Button>
          }
        >
          The web app couldn&apos;t reach the StackNerve API to check your session. Nothing was changed. Try again in a moment.
        </EmptyState>
      </div>
    </main>
  );
}
