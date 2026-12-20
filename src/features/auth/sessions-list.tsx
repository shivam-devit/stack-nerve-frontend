"use client";

import { LogOut, MonitorSmartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { useSignOut } from "@/components/app/session-clock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { SessionSummary } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

export function SessionsList({ sessions }: { sessions: SessionSummary[] }) {
  const router = useRouter();
  const { signOut, busy: signingOut } = useSignOut();
  const [target, setTarget] = useState<SessionSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function revoke(session: SessionSummary) {
    setBusy(true);
    setError(null);
    try {
      await apiRequest<void>("DELETE", `/api/v1/auth/sessions/${session.id}`);
      setTarget(null);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiError ? describeError(caught) : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Session</TableHead>
            <TableHead>Source IP</TableHead>
            <TableHead>Signed in</TableHead>
            <TableHead>Last active</TableHead>
            <TableHead>Ends by</TableHead>
            <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow key={session.id}>
              <TableCell>
                <span className="flex items-center gap-2">
                  <MonitorSmartphone className="size-4 text-ink-3" aria-hidden />
                  {session.current ? <Badge tone="ok" dot>This session</Badge> : <span className="mono text-ink-3">{session.id.slice(0, 8)}…</span>}
                </span>
              </TableCell>
              <TableCell className="mono">{session.source_ip ?? "—"}</TableCell>
              <TableCell className="text-ink-3">{formatDateTime(session.created_at)}</TableCell>
              <TableCell className="text-ink-3">{formatDateTime(session.last_seen_at)}</TableCell>
              <TableCell className="text-ink-3">{formatDateTime(session.expires_at)}</TableCell>
              <TableCell className="text-right">
                {session.current ? (
                  <Button size="sm" onClick={() => void signOut()} disabled={signingOut}>
                    <LogOut aria-hidden />
                    Sign out
                  </Button>
                ) : (
                  <Button size="sm" variant="danger-soft" onClick={() => { setError(null); setTarget(session); }}>
                    Sign out session
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => !open && setTarget(null)}
        icon={LogOut}
        tone="warn"
        title="Sign out this session?"
        description={target ? `Signed in ${formatDateTime(target.created_at)} from ${target.source_ip ?? "an unknown address"}.` : undefined}
        consequences={[{ kind: "yes", text: "That device is signed out immediately." }, { kind: "no", text: "This session stays signed in." }]}
        confirmLabel="Sign out session"
        danger
        busy={busy}
        error={error}
        onConfirm={() => target && void revoke(target)}
      />
    </>
  );
}
