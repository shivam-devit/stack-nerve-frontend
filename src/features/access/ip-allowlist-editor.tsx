"use client";

import { CircleAlert, Globe, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Card, CardHeader } from "@/components/app/card";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { describedBy, Field } from "@/components/app/field";
import { Notice } from "@/components/app/notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { apiRequest } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { IpAllowlist, Member } from "@/lib/api/types";
import { MAX_ENTRIES, parseEntry } from "@/lib/ip";

export function IpAllowlistEditor({ member, saved, canManage }: { member: Member; saved: string[]; canManage: boolean }) {
  const router = useRouter();
  const [entries, setEntries] = useState<string[]>(saved);
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string | undefined>();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const added = entries.filter((entry) => !saved.includes(entry));
  const removed = saved.filter((entry) => !entries.includes(entry));
  const dirty = added.length > 0 || removed.length > 0;
  useUnsavedChanges(dirty);
  const editable = canManage && member.status !== "revoked";
  const parsedDraft = draft.trim() ? parseEntry(draft) : null;

  function add(event: FormEvent) {
    event.preventDefault();
    setResult(null);
    const parsed = parseEntry(draft);
    if (!parsed.ok) return setDraftError(parsed.error);
    if (entries.includes(parsed.entry.value)) return setDraftError("That entry is already in the list.");
    if (entries.length >= MAX_ENTRIES) return setDraftError(`A member can have at most ${MAX_ENTRIES} entries.`);
    setEntries([...entries, parsed.entry.value]);
    setDraft("");
    setDraftError(undefined);
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const stored = await apiRequest<IpAllowlist>("PUT", `/api/v1/organization/members/${member.id}/ip-allowlist`, { body: { entries } });
      setEntries(stored.entries);
      setConfirming(false);
      setResult(stored.entries.length ? `Allowlist saved with ${stored.entries.length} entr${stored.entries.length === 1 ? "y" : "ies"}.` : "Allowlist cleared. Sign-in is allowed from any network.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiError ? (caught.fieldErrors[0]?.message ?? describeError(caught)) : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {result ? <Notice tone="ok" role="status"><span className="text-current">{result}</span></Notice> : null}
      {!canManage ? <Notice tone="neutral">Your account can view allowlists but not change them.</Notice> : null}
      <Card>
        <CardHeader title={member.display_name} description={<span className="mono">{member.username}</span>} actions={<Badge tone={entries.length ? "info" : "neutral"}>{entries.length ? `${entries.length} of ${MAX_ENTRIES}` : "Unrestricted"}</Badge>} />
        {editable ? (
          <form noValidate onSubmit={add} className="grid items-start gap-2.5 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Field
              id="ip-entry"
              label="IP address or CIDR range"
              error={draftError}
              hint={parsedDraft?.ok ? (parsedDraft.entry.note ?? (parsedDraft.entry.broad ? "This is a very broad range." : `Valid IPv${parsedDraft.entry.version}${parsedDraft.entry.prefix === null ? " address" : " range"}.`)) : "e.g. 203.0.113.10, 198.51.100.0/24 or 2001:db8::/48"}
            >
              <Input
                id="ip-entry"
                className="mono"
                spellCheck={false}
                autoComplete="off"
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setDraftError(undefined);
                }}
                {...describedBy("ip-entry", draftError, true)}
              />
            </Field>
            <Button type="submit" className="sm:mt-[26px]">
              <Plus aria-hidden />
              Add entry
            </Button>
          </form>
        ) : null}
        {entries.length ? (
          <ul className="divide-y divide-line-subtle">
            {entries.map((entry) => {
              const parsed = parseEntry(entry);
              const isNew = !saved.includes(entry);
              return (
                <li key={entry} className="flex items-center gap-3 px-4 py-2.5">
                  <Globe className="size-4 flex-none text-ink-3" aria-hidden />
                  <span className="mono flex-1">{entry}</span>
                  {parsed.ok && parsed.entry.broad ? <Badge tone="warn">Broad range</Badge> : null}
                  {isNew ? <Badge tone="warn">Unsaved</Badge> : null}
                  {editable ? (
                    <Button variant="ghost" size="icon-sm" aria-label={`Remove ${entry}`} onClick={() => { setEntries(entries.filter((e) => e !== entry)); setResult(null); }}>
                      <Trash2 aria-hidden />
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={Globe} title="No IP restriction">
            {member.display_name} can sign in from any network. Add an address or range to limit where they can sign in from.
          </EmptyState>
        )}
        {removed.length ? (
          <p className="border-t border-line px-4 py-2.5 text-xs text-warn">
            Removing on save: <span className="mono">{removed.join(", ")}</span>
          </p>
        ) : null}
      </Card>

      {dirty ? (
        <div className="sticky bottom-3 z-[5] flex flex-wrap items-center gap-2.5 rounded-lg bg-plat py-2.5 pr-3 pl-4 text-sm text-plat-text shadow-lg" role="status">
          <CircleAlert className="size-4" aria-hidden />
          <span className="flex-1">Unsaved allowlist changes</span>
          <Button variant="ghost" size="sm" className="text-plat-text opacity-80 hover:bg-white/15 hover:text-plat-text hover:opacity-100" onClick={() => setEntries(saved)}>
            Discard
          </Button>
          <Button variant="primary" size="sm" onClick={() => setConfirming(true)}>Review and save</Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        icon={Globe}
        tone={entries.length ? "brand" : "warn"}
        title={`Save IP allowlist for ${member.display_name}?`}
        description="The new list replaces the current one and applies to their next request."
        consequences={[
          ...added.map((entry) => ({ kind: "info" as const, text: <>Allow <span className="mono">{entry}</span></> })),
          ...removed.map((entry) => ({ kind: "yes" as const, text: <>Stop allowing <span className="mono">{entry}</span></> })),
          entries.length
            ? { kind: "yes" as const, text: "Requests from any other address are refused, even with a valid session." }
            : { kind: "yes" as const, text: "With an empty list there's no restriction: any network is allowed." },
        ]}
        confirmLabel="Save allowlist"
        busy={busy}
        error={error}
        onConfirm={() => void save()}
      />
    </div>
  );
}
