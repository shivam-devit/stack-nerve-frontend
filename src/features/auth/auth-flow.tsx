"use client";

import { ChevronLeft, CircleCheck, Clock, Copy, Download, Eye, EyeOff, Info, KeyRound, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { describedBy, Field } from "@/components/app/field";
import { Notice, type NoticeTone } from "@/components/app/notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { FlowStepResponse, LoginResult, NextStepResponse, TotpEnrollment } from "@/lib/api/types";
import { ROLE_HOME } from "@/lib/roles";
import { cn } from "@/lib/utils";

import { AuthHeading } from "./auth-heading";
import { CodeInput } from "./code-input";

/** Password rules from the contract; the backend checks them again. */
const MIN_PASSWORD = 12;
const MAX_PASSWORD = 128;
/** Flow lifetimes from the backend (login MFA 5 min, enrollment 15 min), used only to scale the bar. */
const LOGIN_FLOW_SECONDS = 5 * 60;
const ENROLLMENT_FLOW_SECONDS = 15 * 60;

export type Message = { tone: NoticeTone; title: string; body?: string };

type Flow = { flowToken: string; expiresAt: number; username: string };

/**
 * Every secret here (flow token, TOTP secret, recovery codes, passwords) lives only in component
 * state for the current flow and is dropped when the flow ends. Nothing is written to storage.
 */
type Step =
  | { name: "credentials"; message?: Message; retryUntil?: number }
  | ({ name: "totp" } & Flow)
  | ({ name: "setup"; enrollment: TotpEnrollment } & Flow)
  | ({ name: "verify"; enrollment: TotpEnrollment } & Flow)
  | ({ name: "password" } & Flow)
  | { name: "done"; activated: boolean };

const EXPIRED: Message = {
  tone: "err",
  title: "This step expired",
  body: "For security, each step must be finished in time. Sign in again to continue.",
};

const MISSING_DIGITS: Message = { tone: "err", title: "Enter all 6 digits", body: "Nothing was sent yet." };

function unexpected(caught: unknown): Message {
  return { tone: "err", title: "Something went wrong", body: caught instanceof ApiError ? describeError(caught) : "Try again." };
}

function retryUntil(caught: unknown): number | undefined {
  if (!(caught instanceof ApiError) || !caught.is("too_many_attempts")) return undefined;
  return Date.now() + (caught.retryAfterSeconds ?? 60) * 1000;
}

function isFlowRejected(caught: unknown): boolean {
  return caught instanceof ApiError && caught.is("invalid_credentials");
}

export function AuthFlow({ initialMessage }: { initialMessage?: Message }) {
  const [step, setStep] = useState<Step>({ name: "credentials", message: initialMessage });
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to each new step's heading so screen readers announce it.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [step.name]);

  const restart = (message?: Message, until?: number) => setStep({ name: "credentials", message, retryUntil: until });

  switch (step.name) {
    case "credentials":
      return <Credentials key={step.retryUntil ?? 0} headingRef={heading} step={step} onNext={setStep} />;
    case "totp":
      return <TotpStep headingRef={heading} flow={step} onRestart={restart} />;
    case "setup":
      return <SetupStep headingRef={heading} step={step} onNext={setStep} onRestart={restart} />;
    case "verify":
      return <VerifyStep headingRef={heading} step={step} onNext={setStep} onRestart={restart} />;
    case "password":
      return <PasswordStep headingRef={heading} flow={step} onNext={setStep} onRestart={restart} />;
    case "done":
      return <DoneStep headingRef={heading} activated={step.activated} onDone={() => restart()} />;
  }
}

type HeadingRef = { headingRef: React.RefObject<HTMLHeadingElement | null> };

function MessageBox({ message }: { message?: Message | null }) {
  if (!message) return null;
  return (
    <Notice tone={message.tone} title={message.title} role={message.tone === "err" ? "alert" : "status"}>
      {message.body}
    </Notice>
  );
}

function mmss(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Seconds until `until` (ms), ticking every second; calls `onZero` once when it runs out. */
function useSecondsLeft(until: number | undefined, onZero?: () => void): number {
  const [now, setNow] = useState(() => Date.now());
  const zero = useRef(onZero);
  useEffect(() => {
    zero.current = onZero;
  });
  useEffect(() => {
    if (!until) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= until) {
        window.clearInterval(timer);
        zero.current?.();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [until]);
  return until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0;
}

/** Countdown to the backend's `flow_expires_at`; returns to sign-in when it runs out. */
function FlowBar({ flow, total, onExpire }: { flow: Flow; total: number; onExpire: () => void }) {
  const left = useSecondsLeft(flow.expiresAt, onExpire);
  return (
    <div className="flex items-center gap-2 text-xs text-ink-3" role="timer" aria-label="Time left for this step">
      <Clock className="size-3 flex-none" aria-hidden />
      <span className="whitespace-nowrap">
        This step expires in <b className="text-ink tabular-nums">{mmss(left)}</b>
      </span>
      <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
        <i className="block h-full bg-brand" style={{ width: `${Math.min(100, (left / total) * 100)}%` }} />
      </span>
    </div>
  );
}

function Stepper({ current }: { current: 0 | 1 | 2 | 3 }) {
  const steps = ["Authenticator", "Confirm", "Password", "Sign in"];
  return (
    <ol className="flex items-center gap-1.5" aria-label={`Activation step ${current + 1} of 4`}>
      {steps.map((label, index) => (
        <li key={label} className="flex flex-1 flex-col gap-1.5" aria-current={index === current ? "step" : undefined}>
          <span className={cn("h-1 rounded-full", index <= current ? "bg-brand" : "bg-line")} />
          <span className={cn("text-2xs font-semibold", index === current ? "text-brand-text" : "text-ink-3")}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

function PasswordInput({ id, label, value, onChange, autoComplete, error, describedById }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  error?: string;
  describedById?: string;
}) {
  const [show, setShow] = useState(false);
  const aria = describedBy(id, error);
  return (
    <Field id={id} label={label} error={error}>
      <div className="relative flex items-center">
        <Input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          maxLength={256}
          className="h-10 pr-10 text-base"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...aria}
          aria-describedby={[aria["aria-describedby"], describedById].filter(Boolean).join(" ") || undefined}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          className="absolute right-1.5"
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          onClick={() => setShow((visible) => !visible)}
        >
          {show ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </Field>
  );
}

function Credentials({ headingRef, step, onNext }: HeadingRef & { step: Extract<Step, { name: "credentials" }>; onNext: (step: Step) => void }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | undefined>(step.message);
  const [until, setUntil] = useState(step.retryUntil);
  const waitLeft = useSecondsLeft(until, () => setUntil(undefined));
  const throttled = Boolean(until) && waitLeft > 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const name = username.trim().toLowerCase();
    if (!name || !password) {
      setMessage({ tone: "err", title: "Enter your username and password", body: "Both are required." });
      return;
    }
    setBusy(true);
    setMessage(undefined);
    try {
      const flow = await apiRequest<FlowStepResponse>("POST", "/api/v1/auth/login", { body: { username: name, password } });
      setPassword("");
      const base: Flow = { flowToken: flow.flow_token, expiresAt: Date.parse(flow.flow_expires_at), username: name };
      if (flow.next_step === "totp") {
        onNext({ name: "totp", ...base });
        return;
      }
      const enrollment = await apiRequest<TotpEnrollment>("POST", "/api/v1/auth/enrollment/totp", { body: { flow_token: flow.flow_token } });
      onNext({ name: "setup", enrollment, ...base });
    } catch (caught) {
      setBusy(false);
      const wait = retryUntil(caught);
      if (wait) {
        setUntil(wait);
        return;
      }
      if (caught instanceof ApiError && caught.is("ip_not_allowed")) {
        router.replace("/access-denied");
        return;
      }
      setMessage(
        isFlowRejected(caught)
          ? {
              tone: "err",
              title: "Username or password is incorrect",
              body: "If you were given a temporary password, it may have expired or already been used. Ask your administrator for a new one.",
            }
          : unexpected(caught),
      );
    }
  }

  return (
    <>
      <AuthHeading focusRef={headingRef} title="Sign in">
        Use your StackNerve username. New accounts sign in with the temporary password an administrator gave you.
      </AuthHeading>
      <MessageBox message={message} />
      {throttled ? (
        <Notice tone="warn" title="Too many attempts" role="status">
          Try again in <span className="tabular-nums">{waitLeft}</span> s.
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field id="username" label="Username">
          <Input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={64}
            required
            className="mono h-10 text-base"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </Field>
        <PasswordInput id="password" label="Password" value={password} onChange={setPassword} autoComplete="current-password" />
        <Button type="submit" variant="primary" size="lg" block disabled={busy || throttled}>
          {busy ? "Signing in…" : "Continue"}
        </Button>
      </form>
      <p className="text-xs text-ink-3">
        Lost your authenticator and recovery codes? Ask an Organization Admin to reset it. Super Admins can&apos;t reset customer accounts.
      </p>
    </>
  );
}

function TotpStep({ headingRef, flow, onRestart }: HeadingRef & { flow: Flow; onRestart: (message?: Message, until?: number) => void }) {
  const router = useRouter();
  const [recovery, setRecovery] = useState(false);
  const [code, setCode] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const cleanRecovery = recoveryCode.trim();
    if (recovery ? !/^[A-Z0-9]{5}-?[A-Z0-9]{5}$/i.test(cleanRecovery) : !/^\d{6}$/.test(code)) {
      setMessage(recovery ? { tone: "err", title: "Enter a recovery code like XXXXX-XXXXX", body: "Nothing was sent yet." } : MISSING_DIGITS);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const body = recovery ? { flow_token: flow.flowToken, recovery_code: cleanRecovery } : { flow_token: flow.flowToken, code };
      const result = await apiRequest<LoginResult>("POST", "/api/v1/auth/login/totp", { body });
      router.replace(ROLE_HOME[result.session.user.role]);
      router.refresh();
    } catch (caught) {
      setBusy(false);
      setCode("");
      const wait = retryUntil(caught);
      if (wait) {
        onRestart(undefined, wait);
        return;
      }
      setMessage(
        isFlowRejected(caught)
          ? {
              tone: "err",
              title: recovery ? "That recovery code didn't work" : "That code didn't work",
              body: recovery
                ? "Each recovery code works once. Check it and try another one."
                : "Check that your phone's time is correct, or wait for the next code. After 5 wrong codes you start again.",
            }
          : unexpected(caught),
      );
    }
  }

  return (
    <>
      <AuthHeading focusRef={headingRef} icon={recovery ? KeyRound : Smartphone} title={recovery ? "Use a recovery code" : "Two-step verification"}>
        {recovery ? (
          "Enter one of the 10 recovery codes you saved. Each works once."
        ) : (
          <>
            Enter the current 6-digit code from Google Authenticator for <b className="text-ink">{flow.username}</b>.
          </>
        )}
      </AuthHeading>
      <FlowBar flow={flow} total={LOGIN_FLOW_SECONDS} onExpire={() => onRestart(EXPIRED)} />
      <MessageBox message={message} />
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {recovery ? (
          <Field id="recovery" label="Recovery code">
            <Input
              id="recovery"
              autoComplete="off"
              spellCheck={false}
              maxLength={16}
              placeholder="XXXXX-XXXXX"
              className="mono h-10 text-base"
              value={recoveryCode}
              onChange={(event) => setRecoveryCode(event.target.value)}
              autoFocus
            />
          </Field>
        ) : (
          <CodeInput label="6-digit code" value={code} onChange={setCode} invalid={Boolean(message)} disabled={busy} autoFocus />
        )}
        <Button type="submit" variant="primary" size="lg" block disabled={busy}>
          {busy ? "Verifying…" : "Verify and sign in"}
        </Button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setRecovery((value) => !value);
            setMessage(null);
          }}
        >
          {recovery ? "Use authenticator code" : "Use a recovery code"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onRestart()}>
          <ChevronLeft aria-hidden />
          Start over
        </Button>
      </div>
      <p className="text-xs text-ink-3">Each code is accepted once. If you just used one, wait for the next code.</p>
    </>
  );
}

function SetupStep({
  headingRef,
  step,
  onNext,
  onRestart,
}: HeadingRef & { step: Extract<Step, { name: "setup" }>; onNext: (step: Step) => void; onRestart: (message?: Message) => void }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const { enrollment } = step;
  // Rendered as an image so any markup inside the SVG can never run in the page.
  const qrSource = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(enrollment.qr_svg)}`;
  const groupedSecret = enrollment.secret.replace(/(.{4})/g, "$1 ").trim();
  const codesText = enrollment.recovery_codes.join("\n");

  return (
    <>
      <Stepper current={0} />
      <Notice tone="ok" title="Password accepted" role="status">
        Finish setting up before the timer below runs out.
      </Notice>
      <AuthHeading focusRef={headingRef} title="Set up your authenticator">
        In Google Authenticator tap <b className="text-ink">+</b> → <b className="text-ink">Scan a QR code</b>.
      </AuthHeading>
      <FlowBar flow={step} total={ENROLLMENT_FLOW_SECONDS} onExpire={() => onRestart(EXPIRED)} />
      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-line bg-panel p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrSource}
          alt="QR code for adding StackNerve to your authenticator app"
          width={150}
          height={150}
          className="flex-none rounded-[10px] border border-line bg-white p-2"
        />
        <div className="flex min-w-[170px] flex-1 flex-col gap-2">
          <span className="text-xs font-semibold text-ink-2">Can&apos;t scan? Enter this key</span>
          <code aria-label="Setup key" className="mono rounded-sm border border-dashed border-line-strong bg-surface px-2 py-1.5 text-[13px]! tracking-[0.08em] text-ink">
            {groupedSecret}
          </code>
          <span className="text-xs text-ink-3">
            Account: StackNerve:{step.username} · time-based · 6 digits
          </span>
        </div>
      </div>
      <section className="flex flex-col gap-2" aria-labelledby="codes-title">
        <div className="flex items-center gap-2">
          <h3 id="codes-title">Recovery codes</h3>
          <Badge tone="warn">Shown only now</Badge>
        </div>
        <p className="text-xs text-ink-3">Each code signs you in once if you lose your phone. Store them offline (password manager or printed).</p>
        <ul className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-panel p-3" aria-label="Recovery codes">
          {enrollment.recovery_codes.map((code) => (
            <li key={code} className="mono rounded-sm border border-line-subtle bg-surface px-2 py-1.5 text-center text-[13px]! tracking-[0.06em]">
              {code}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={async () => {
              await navigator.clipboard.writeText(codesText);
              setCopied(true);
            }}
          >
            {copied ? <CircleCheck /> : <Copy />}
            {copied ? "Copied" : "Copy codes"}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              const url = URL.createObjectURL(new Blob([`StackNerve recovery codes for ${step.username}\n\n${codesText}\n`], { type: "text/plain" }));
              const link = document.createElement("a");
              link.href = url;
              link.download = "stacknerve-recovery-codes.txt";
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download />
            Download .txt
          </Button>
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <Checkbox checked={saved} onCheckedChange={(value) => setSaved(value === true)} className="mt-0.5" />
          I&apos;ve saved my recovery codes somewhere safe
        </label>
      </section>
      <Button variant="primary" size="lg" block disabled={!saved} onClick={() => onNext({ ...step, name: "verify" })}>
        Continue
      </Button>
    </>
  );
}

function VerifyStep({
  headingRef,
  step,
  onNext,
  onRestart,
}: HeadingRef & { step: Extract<Step, { name: "verify" }>; onNext: (step: Step) => void; onRestart: (message?: Message, until?: number) => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setMessage(MISSING_DIGITS);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const next = await apiRequest<NextStepResponse>("POST", "/api/v1/auth/enrollment/totp/verify", { body: { flow_token: step.flowToken, code } });
      const flow: Flow = { flowToken: step.flowToken, expiresAt: step.expiresAt, username: step.username };
      // A user whose authenticator was reset keeps their password, so the backend skips that step.
      onNext(next.next_step === "set_password" ? { name: "password", ...flow } : { name: "done", activated: false });
    } catch (caught) {
      setBusy(false);
      setCode("");
      const wait = retryUntil(caught);
      if (wait) {
        onRestart(undefined, wait);
        return;
      }
      setMessage(
        isFlowRejected(caught)
          ? { tone: "err", title: "That code didn't work", body: "Make sure you scanned the QR code shown here and your phone's time is correct." }
          : unexpected(caught),
      );
    }
  }

  return (
    <>
      <Stepper current={1} />
      <AuthHeading focusRef={headingRef} title="Confirm your authenticator">
        Enter the 6-digit code StackNerve shows in your app.
      </AuthHeading>
      <FlowBar flow={step} total={ENROLLMENT_FLOW_SECONDS} onExpire={() => onRestart(EXPIRED)} />
      <MessageBox message={message} />
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <CodeInput label="6-digit code" value={code} onChange={setCode} invalid={Boolean(message)} disabled={busy} autoFocus />
        <Button type="submit" variant="primary" size="lg" block disabled={busy}>
          {busy ? "Checking…" : "Confirm"}
        </Button>
      </form>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => onNext({ ...step, name: "setup" })}>
        <ChevronLeft aria-hidden />
        Back to QR code
      </Button>
    </>
  );
}

function PasswordStep({
  headingRef,
  flow,
  onNext,
  onRestart,
}: HeadingRef & { flow: Flow; onNext: (step: Step) => void; onRestart: (message?: Message) => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const chars = [...password].length;
  const rules: { ok: boolean; text: ReactNode }[] = [
    { ok: chars >= MIN_PASSWORD, text: `At least ${MIN_PASSWORD} characters` },
    { ok: chars <= MAX_PASSWORD, text: `At most ${MAX_PASSWORD} characters` },
    { ok: chars > 0 && !password.toLowerCase().includes(flow.username.toLowerCase()), text: "Does not contain your username" },
    { ok: chars > 0 && password === confirm, text: "Both entries match" },
  ];
  const ready = rules.every((rule) => rule.ok);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setMessage(null);
    setFieldErrors({});
    try {
      await apiRequest<NextStepResponse>("POST", "/api/v1/auth/enrollment/password", {
        body: { flow_token: flow.flowToken, new_password: password, confirm_password: confirm },
      });
      setPassword("");
      setConfirm("");
      onNext({ name: "done", activated: true });
    } catch (caught) {
      setBusy(false);
      if (isFlowRejected(caught)) {
        onRestart(EXPIRED);
        return;
      }
      if (caught instanceof ApiError && caught.is("validation_failed")) {
        setFieldErrors(Object.fromEntries(caught.fieldErrors.map((item) => [item.field, `Password ${item.message.replace("new_password", "the first entry")}.`])));
        setMessage({ tone: "err", title: "Choose a different password", body: "The server didn't accept it. See the message below the field." });
        return;
      }
      setMessage(unexpected(caught));
    }
  }

  return (
    <>
      <Stepper current={2} />
      <AuthHeading focusRef={headingRef} title="Choose your permanent password">
        Administrators can never see or recover it. A long passphrase is easiest to remember.
      </AuthHeading>
      <FlowBar flow={flow} total={ENROLLMENT_FLOW_SECONDS} onExpire={() => onRestart(EXPIRED)} />
      <MessageBox message={message} />
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <PasswordInput
          id="new-password"
          label="New password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          error={fieldErrors.new_password}
          describedById="password-rules"
        />
        <PasswordInput
          id="confirm-password"
          label="Confirm password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          error={fieldErrors.confirm_password}
          describedById="password-rules"
        />
        <ul id="password-rules" className="flex flex-col gap-1 text-xs" aria-live="polite">
          {rules.map((rule, index) => (
            <li key={index} className={cn("flex items-center gap-1.5", rule.ok ? "text-ok" : "text-ink-3")}>
              {rule.ok ? <CircleCheck className="size-3" aria-hidden /> : <Info className="size-3" aria-hidden />}
              {rule.text}
              <span className="sr-only">{rule.ok ? "(met)" : "(not met yet)"}</span>
            </li>
          ))}
        </ul>
        <Button type="submit" variant="primary" size="lg" block disabled={!ready || busy}>
          {busy ? "Activating…" : "Activate account"}
        </Button>
      </form>
    </>
  );
}

function DoneStep({ headingRef, activated, onDone }: HeadingRef & { activated: boolean; onDone: () => void }) {
  return (
    <>
      <Stepper current={3} />
      <AuthHeading focusRef={headingRef} icon={CircleCheck} tone="ok" title={activated ? "Your account is active" : "Your authenticator is set up"}>
        Sign in now with your {activated ? "new " : ""}password and a <b className="text-ink">new</b> code from your authenticator. The code you
        just used can&apos;t be used again, so wait for the next one.
      </AuthHeading>
      <Button variant="primary" size="lg" block onClick={onDone}>
        Go to sign in
      </Button>
    </>
  );
}
