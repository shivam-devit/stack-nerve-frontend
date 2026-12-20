"use client";

import { Check, Copy, Eye, EyeOff, KeyRound } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { TemporaryCredential } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

/**
 * Shows a one-time temporary password. The value lives only in the parent's state and is
 * dropped when the admin confirms; it is never stored or sent anywhere else.
 */
export function CredentialPanel({
  username,
  credential,
  doneLabel,
  onDone,
}: {
  username: string;
  credential: TemporaryCredential;
  doneLabel: string;
  onDone: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  return (
    <div className="overflow-hidden rounded-lg border-[1.5px] border-warn-border">
      <div className="flex items-center gap-2.5 bg-warn-bg px-4 py-3 text-sm font-semibold text-warn">
        <KeyRound className="size-4" aria-hidden />
        Temporary password · shown once
      </div>
      <div className="flex flex-col gap-3 p-4">
        <dl className="kv">
          <dt>Username</dt>
          <dd className="mono">{username}</dd>
          <dt>Expires</dt>
          <dd>{formatDateTime(credential.expires_at)}</dd>
        </dl>
        <div className="flex items-center gap-2 rounded-md border border-line bg-panel py-1.5 pr-1.5 pl-3">
          <span className="mono flex-1 text-[15px]! tracking-[0.06em] [overflow-wrap:anywhere]" aria-live="polite">
            {visible ? credential.temporary_password : "•".repeat(Math.min(credential.temporary_password.length, 16))}
          </span>
          <Button size="icon-sm" variant="ghost" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
            {visible ? <EyeOff /> : <Eye />}
          </Button>
          <Button
            size="sm"
            onClick={async () => {
              await navigator.clipboard.writeText(credential.temporary_password);
              setCopied(true);
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <p className="text-xs text-ink-3">
          Share it through a secure channel. It works once: at first sign-in they set up two-step verification and choose their own
          password. StackNerve can&apos;t show it again.
        </p>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <Checkbox checked={shared} onCheckedChange={(value) => setShared(value === true)} className="mt-0.5" />
          I&apos;ve shared the temporary password securely.
        </label>
        <Button variant="primary" className="self-start" disabled={!shared} onClick={onDone}>
          {doneLabel}
        </Button>
      </div>
    </div>
  );
}
