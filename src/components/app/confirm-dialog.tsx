"use client";

import { Check, Info, X, type LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { Notice } from "./notice";

export type Consequence = { kind: "yes" | "no" | "info"; text: ReactNode };

const ICON_TONE = {
  brand: "border-brand/25 bg-brand-subtle text-brand-text",
  warn: "border-warn-border bg-warn-bg text-warn",
  err: "border-err-border bg-err-bg text-err",
} as const;

/**
 * Short confirmation for a consequential action. Optional typed confirmation and acknowledgement
 * keep destructive actions deliberate; the action runs only from the confirm button.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  icon: Icon,
  tone = "brand",
  title,
  description,
  consequences,
  confirmLabel,
  danger = false,
  typeToConfirm,
  acknowledgement,
  busy = false,
  error,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: LucideIcon;
  tone?: keyof typeof ICON_TONE;
  title: string;
  description?: ReactNode;
  consequences?: Consequence[];
  confirmLabel: string;
  danger?: boolean;
  typeToConfirm?: string;
  acknowledgement?: string;
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  const typedId = useId();
  const [typed, setTyped] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const ready = (!typeToConfirm || typed === typeToConfirm) && (!acknowledgement || acknowledged) && !busy;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        if (!next) {
          setTyped("");
          setAcknowledged(false);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogBody>
          <div className="flex gap-3.5">
            <span className={cn("grid size-10 flex-none place-items-center rounded-lg border", ICON_TONE[tone])}>
              <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <DialogTitle>{title}</DialogTitle>
              {description ? <DialogDescription>{description}</DialogDescription> : null}
            </div>
          </div>
          {consequences?.length ? (
            <ul className="flex flex-col gap-1.5 rounded-md border border-line-subtle bg-panel p-3 text-sm">
              {consequences.map((item, index) => (
                <li key={index} className="flex items-start gap-2 text-ink-2">
                  {item.kind === "yes" ? (
                    <X className="mt-0.5 size-3.5 flex-none text-err" aria-label="Consequence" />
                  ) : item.kind === "no" ? (
                    <Check className="mt-0.5 size-3.5 flex-none text-ok" aria-label="Unchanged" />
                  ) : (
                    <Info className="mt-0.5 size-3.5 flex-none text-brand-text" aria-label="Note" />
                  )}
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {children}
          {typeToConfirm ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor={typedId} className="text-sm font-[550]">
                Type <span className="mono font-semibold">{typeToConfirm}</span> to confirm
              </label>
              <Input id={typedId} autoComplete="off" spellCheck={false} value={typed} onChange={(event) => setTyped(event.target.value)} />
            </div>
          ) : null}
          {acknowledgement ? (
            <label className="flex cursor-pointer items-start gap-2.5 text-sm">
              <Checkbox checked={acknowledged} onCheckedChange={(value) => setAcknowledged(value === true)} className="mt-0.5" />
              {acknowledgement}
            </label>
          ) : null}
          {error ? (
            <Notice tone="err" role="alert">
              <span className="text-current">{error}</span>
            </Notice>
          ) : null}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button disabled={busy}>Cancel</Button>
          </DialogClose>
          <Button variant={danger ? "danger" : "primary"} disabled={!ready} onClick={onConfirm}>
            {busy ? "Working…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
