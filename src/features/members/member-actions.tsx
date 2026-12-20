"use client";

import { Ban, ChevronDown, KeyRound, PauseCircle, PlayCircle, ShieldCheck, Smartphone, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog, type Consequence } from "@/components/app/confirm-dialog";
import { Notice } from "@/components/app/notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { apiRequest } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { Member, TemporaryCredential } from "@/lib/api/types";

import { CredentialPanel } from "./credential-panel";

type ActionKey = "promote" | "suspend" | "reinstate" | "revoke" | "temporary-password" | "totp-reset";

type ActionSpec = {
  label: string;
  icon: LucideIcon;
  tone: "brand" | "warn" | "err";
  title: string;
  description: string;
  consequences: Consequence[];
  confirm: string;
  danger?: boolean;
  typeToConfirm?: string;
  acknowledgement?: string;
  done: string;
};

function specs(member: Member): Record<ActionKey, ActionSpec> {
  const who = member.display_name;
  return {
    promote: {
      label: "Promote to Organization Admin",
      icon: ShieldCheck,
      tone: "brand",
      title: `Promote ${who} to Organization Admin?`,
      description: "Organization Admins manage everyone in this organization.",
      consequences: [
        { kind: "yes", text: "They can create, suspend and revoke members, including other admins." },
        { kind: "yes", text: "They can assign permission bundles and production write access." },
        { kind: "yes", text: "They can change IP allowlists and read the organization audit." },
      ],
      confirm: "Promote",
      acknowledgement: "I understand this gives full administrative control of the organization.",
      done: `${who} is now an Organization Admin.`,
    },
    suspend: {
      label: "Suspend",
      icon: PauseCircle,
      tone: "warn",
      title: `Suspend ${who}?`,
      description: "They're signed out everywhere and can't sign in until reinstated.",
      consequences: [
        { kind: "yes", text: "All of their active sessions end now." },
        { kind: "no", text: "Their permissions and IP allowlist are kept for reinstatement." },
        { kind: "info", text: "Refused if they're the last active Organization Admin." },
      ],
      confirm: "Suspend member",
      danger: true,
      done: `${who} is suspended.`,
    },
    reinstate: {
      label: "Reinstate",
      icon: PlayCircle,
      tone: "brand",
      title: `Reinstate ${who}?`,
      description: member.activated_at ? "They can sign in again." : "They return to pending activation and can complete their first sign-in.",
      consequences: [{ kind: "no", text: "Their previous permissions and IP allowlist apply again." }],
      confirm: "Reinstate member",
      done: `${who} is reinstated.`,
    },
    revoke: {
      label: "Revoke access permanently",
      icon: Ban,
      tone: "err",
      title: `Revoke ${who} permanently?`,
      description: "This can't be undone. The account can never sign in again.",
      consequences: [
        { kind: "yes", text: "All of their sessions end now." },
        { kind: "yes", text: "The account is closed permanently; create a new member if they return." },
        { kind: "no", text: "Their past activity stays in the audit history." },
        { kind: "info", text: "Refused if they're the last active Organization Admin." },
      ],
      confirm: "Revoke permanently",
      danger: true,
      typeToConfirm: member.username,
      done: `${who}'s access is revoked.`,
    },
    "temporary-password": {
      label: "Issue new temporary password",
      icon: KeyRound,
      tone: "brand",
      title: `Issue a new temporary password for ${who}?`,
      description: "For members who haven't activated yet. The previous temporary password stops working.",
      consequences: [{ kind: "info", text: "The new password is shown once for you to share securely." }],
      confirm: "Issue password",
      done: "New temporary password issued.",
    },
    "totp-reset": {
      label: "Reset two-step verification",
      icon: Smartphone,
      tone: "warn",
      title: `Reset two-step verification for ${who}?`,
      description: "Use this when they've lost their authenticator and recovery codes.",
      consequences: [
        { kind: "yes", text: "Their authenticator and recovery codes stop working, and their sessions end." },
        { kind: "info", text: "At next sign-in they set up a new authenticator with their existing password." },
        { kind: "no", text: "Their password is unchanged and never visible to you." },
      ],
      confirm: "Reset two-step verification",
      danger: true,
      acknowledgement: "I've confirmed this request with them through a trusted channel.",
      done: "Two-step verification reset. They'll set it up at next sign-in.",
    },
  };
}

function available(member: Member, canManage: boolean, canPromote: boolean): ActionKey[] {
  if (!canManage || member.status === "revoked") return [];
  const live = member.status === "active" || member.status === "pending_activation";
  const keys: ActionKey[] = [];
  if (canPromote && member.role === "DEVELOPER" && live) keys.push("promote");
  if (member.status === "pending_activation") keys.push("temporary-password");
  if (member.status === "active" && member.mfa_enrolled) keys.push("totp-reset");
  if (live) keys.push("suspend");
  if (member.status === "suspended") keys.push("reinstate");
  keys.push("revoke");
  return keys;
}

export function MemberActions({ member, canManage, canPromote }: { member: Member; canManage: boolean; canPromote: boolean }) {
  const router = useRouter();
  const [action, setAction] = useState<ActionKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [credential, setCredential] = useState<TemporaryCredential | null>(null);
  const keys = available(member, canManage, canPromote);
  const all = specs(member);

  async function run(key: ActionKey) {
    setBusy(true);
    setError(null);
    try {
      const path = `/api/v1/organization/members/${member.id}/${key}`;
      if (key === "temporary-password") {
        setCredential(await apiRequest<TemporaryCredential>("POST", path));
      } else {
        await apiRequest<Member>("POST", path);
      }
      setDone(all[key].done);
      setAction(null);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiError ? describeError(caught) : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!keys.length) {
    return member.status === "revoked" ? null : <p className="text-xs text-ink-3">Your account can&apos;t manage members.</p>;
  }

  const primary = keys.filter((key) => key !== "revoke");
  const spec = action ? all[action] : null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>
            Actions
            <ChevronDown aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[260px]">
          {primary.map((key) => {
            const Icon = all[key].icon;
            return (
              <DropdownMenuItem key={key} onSelect={() => { setError(null); setAction(key); }}>
                <Icon aria-hidden />
                {all[key].label}
              </DropdownMenuItem>
            );
          })}
          {keys.includes("revoke") ? (
            <>
              {primary.length ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem variant="destructive" onSelect={() => { setError(null); setAction("revoke"); }}>
                <Ban aria-hidden />
                {all.revoke.label}
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {spec && action ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setAction(null)}
          icon={spec.icon}
          tone={spec.tone}
          title={spec.title}
          description={spec.description}
          consequences={spec.consequences}
          confirmLabel={spec.confirm}
          danger={spec.danger}
          typeToConfirm={spec.typeToConfirm}
          acknowledgement={spec.acknowledgement}
          busy={busy}
          error={error}
          onConfirm={() => void run(action)}
        />
      ) : null}
      <Dialog open={credential !== null} onOpenChange={() => undefined}>
        <DialogContent showCloseButton={false} onEscapeKeyDown={(event) => event.preventDefault()} onInteractOutside={(event) => event.preventDefault()}>
          <DialogBody>
            <DialogTitle>New temporary password</DialogTitle>
            <DialogDescription>For {member.display_name}. Shown once.</DialogDescription>
            {credential ? <CredentialPanel username={member.username} credential={credential} doneLabel="Done" onDone={() => setCredential(null)} /> : null}
          </DialogBody>
        </DialogContent>
      </Dialog>
      {done ? (
        <div className="basis-full">
          <Notice tone="ok" role="status">
            <span className="text-current">{done}</span>
          </Notice>
        </div>
      ) : null}
    </>
  );
}
