"use client";

import { Building2, CircleAlert, Database, Layers, Lock, PencilLine, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Card, CardHeader } from "@/components/app/card";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { Notice } from "@/components/app/notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { apiRequest, newIdempotencyKey } from "@/lib/api/client";
import { BUNDLES } from "@/lib/api/labels";
import { ApiError, describeError } from "@/lib/api/problem";
import type { Bundle, Grant, Member } from "@/lib/api/types";
import { cn } from "@/lib/utils";

const MATRIX: Array<{ bundle: Bundle; icon: typeof Database }> = [
  { bundle: "DATABASE_READ", icon: Database },
  { bundle: "DATABASE_WRITE", icon: PencilLine },
  { bundle: "BULK_UPDATE", icon: Layers },
];

type Change = { bundle: Bundle; grant: boolean };

/** Changes are staged locally, reviewed, then applied one request per grant. Nothing changes until "Apply". */
export function GrantEditor({ member, grants, canManage }: { member: Member; grants: Grant[]; canManage: boolean }) {
  const router = useRouter();
  const orgGrants = useMemo(() => new Map(grants.filter((g) => g.scope.type === "organization").map((g) => [g.bundle, g])), [grants]);
  const otherScopes = grants.filter((g) => g.scope.type !== "organization");
  const [desired, setDesired] = useState<Set<Bundle>>(() => new Set(orgGrants.keys()));
  const [reviewing, setReviewing] = useState(false);
  const [prodDialog, setProdDialog] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const changes: Change[] = (Object.keys(BUNDLES) as Bundle[]).flatMap((bundle) => {
    const has = orgGrants.has(bundle);
    const wants = desired.has(bundle);
    return has === wants ? [] : [{ bundle, grant: wants }];
  });
  useUnsavedChanges(changes.length > 0);
  const editable = canManage && member.status !== "revoked";

  function toggle(bundle: Bundle, on: boolean) {
    setResult(null);
    setDesired((current) => {
      const next = new Set(current);
      if (on) next.add(bundle);
      else next.delete(bundle);
      return next;
    });
  }

  async function apply() {
    setBusy(true);
    setError(null);
    const failures: string[] = [];
    for (const change of changes) {
      try {
        if (change.grant) {
          await apiRequest<Grant>("POST", `/api/v1/organization/members/${member.id}/grants`, {
            body: { bundle: change.bundle, scope: { type: "organization", id: null } },
            idempotencyKey: newIdempotencyKey(),
          });
        } else {
          const grant = orgGrants.get(change.bundle);
          if (grant) await apiRequest<void>("DELETE", `/api/v1/organization/members/${member.id}/grants/${grant.id}`);
        }
      } catch (caught) {
        if (caught instanceof ApiError && caught.is("grant_exists")) continue;
        failures.push(`${BUNDLES[change.bundle].label}: ${caught instanceof ApiError ? describeError(caught) : "failed"}`);
      }
    }
    setBusy(false);
    setReviewing(false);
    setProdDialog(false);
    if (failures.length) setError(`Some changes weren't applied. ${failures.join(" ")}`);
    else setResult(`${changes.length} change${changes.length === 1 ? "" : "s"} applied for ${member.display_name}.`);
    router.refresh();
  }

  const prodOn = desired.has("PRODUCTION_WRITE");

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {result ? <Notice tone="ok" role="status"><span className="text-current">{result}</span></Notice> : null}
      {error ? <Notice tone="err" role="alert"><span className="text-current">{error}</span></Notice> : null}
      {!canManage ? <Notice tone="neutral">Your account can view permissions but not change them.</Notice> : null}
      <Card>
        <CardHeader title={member.display_name} description={<span className="mono">{member.username}</span>} />
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th className="border-b border-line bg-panel px-3 py-2.5 text-left text-xs font-semibold text-ink-2">Bundle</th>
                <th className="w-[200px] border-b border-line bg-panel px-3 py-2.5 text-center text-xs font-semibold text-ink-2">
                  <span className="inline-flex items-center gap-1.5"><Building2 className="size-3.5" aria-hidden />Whole organization</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {MATRIX.map(({ bundle, icon: Icon }) => {
                const changed = orgGrants.has(bundle) !== desired.has(bundle);
                const writeBundle = bundle !== "DATABASE_READ";
                return (
                  <tr key={bundle}>
                    <td className="border-b border-line-subtle px-3 py-2.5">
                      <span className="flex items-center gap-2 font-semibold"><Icon className="size-4" aria-hidden />{BUNDLES[bundle].label}</span>
                      <span className="mt-0.5 block text-xs text-ink-3">
                        {BUNDLES[bundle].description}
                        {writeBundle ? " · in production only with production write access" : ""}
                      </span>
                    </td>
                    <td className={cn("border-b border-line-subtle px-3 py-2.5 text-center", changed && "bg-warn-bg/80 shadow-[inset_0_0_0_1.5px_var(--warn)]")}>
                      <Checkbox
                        checked={desired.has(bundle)}
                        disabled={!editable}
                        onCheckedChange={(value) => toggle(bundle, value === true)}
                        aria-label={`${BUNDLES[bundle].label} across the whole organization`}
                      />
                      {changed ? <span className="mt-1 block text-2xs font-semibold text-warn">Unsaved</span> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="flex items-start gap-1.5 px-4 py-3 text-xs text-ink-3">
          <Lock className="mt-px size-3.5 flex-none" aria-hidden />
          Project, environment and connection scopes become available when those arrive in a later phase. Grants are additive; there are no deny rules.
        </p>
      </Card>

      <section className={cn("flex items-start gap-3.5 rounded-lg border-[1.5px] border-err-border bg-[linear-gradient(180deg,var(--err-bg),var(--surface)_70%)] p-4", desired.has("PRODUCTION_WRITE") !== orgGrants.has("PRODUCTION_WRITE") && "shadow-[0_0_0_2px_var(--warn)]")}>
        <span className="grid size-10 flex-none place-items-center rounded-[10px] bg-err-solid text-white"><ShieldAlert className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 text-base">
            Production write access
            <Badge tone="err">PROD</Badge>
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            Separate from the bundles above. Without it, write and bulk bundles never apply to production databases, even when granted.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prodOn}
          aria-label="Production write access"
          disabled={!editable}
          onClick={() => (prodOn ? toggle("PRODUCTION_WRITE", false) : setProdDialog(true))}
          className="relative h-5 w-9 flex-none rounded-full bg-line-strong transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform aria-checked:bg-err-solid aria-checked:after:translate-x-4 disabled:cursor-not-allowed disabled:opacity-45"
        />
      </section>

      {otherScopes.length ? (
        <Card>
          <CardHeader title="Other grants" description="Grants at narrower scopes. Shown read-only." />
          <ul className="flex flex-wrap gap-1.5 p-4">
            {otherScopes.map((grant) => (
              <li key={grant.id}><Badge tone="neutral">{BUNDLES[grant.bundle].label} · {grant.scope.type}</Badge></li>
            ))}
          </ul>
        </Card>
      ) : null}

      {changes.length ? (
        <div className="sticky bottom-3 z-[5] flex flex-wrap items-center gap-2.5 rounded-lg bg-plat py-2.5 pr-3 pl-4 text-sm text-plat-text shadow-lg" role="status">
          <CircleAlert className="size-4" aria-hidden />
          <span className="flex-1">{changes.length} unsaved change{changes.length === 1 ? "" : "s"}</span>
          <Button variant="ghost" size="sm" className="text-plat-text opacity-80 hover:bg-white/15 hover:text-plat-text hover:opacity-100" onClick={() => setDesired(new Set(orgGrants.keys()))}>
            Discard
          </Button>
          <Button variant="primary" size="sm" onClick={() => setReviewing(true)}>Review changes</Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={reviewing}
        onOpenChange={setReviewing}
        icon={ShieldAlert}
        title={`Apply ${changes.length} change${changes.length === 1 ? "" : "s"} for ${member.display_name}?`}
        description="Takes effect on their next request. Every change is recorded in the security audit."
        consequences={changes.map((change) => ({
          kind: change.grant ? "info" : "yes",
          text: `${change.grant ? "Grant" : "Revoke"} ${BUNDLES[change.bundle].label} · whole organization`,
        }))}
        confirmLabel="Apply changes"
        busy={busy}
        onConfirm={() => void apply()}
      />
      <ConfirmDialog
        open={prodDialog}
        onOpenChange={setProdDialog}
        icon={ShieldAlert}
        tone="err"
        title={`Allow ${member.display_name} to write to production?`}
        description="This stages the change; you apply it with the other changes."
        consequences={[
          { kind: "yes", text: "Their write and bulk bundles will also apply to production databases." },
          { kind: "info", text: "Every production change they make is audited." },
        ]}
        confirmLabel="Stage production write access"
        danger
        acknowledgement="I've confirmed this member needs production write access."
        onConfirm={() => {
          toggle("PRODUCTION_WRITE", true);
          setProdDialog(false);
        }}
      />
    </div>
  );
}
