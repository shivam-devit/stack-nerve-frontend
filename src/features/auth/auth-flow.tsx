"use client";

import { Check, CircleCheck, CircleHelp, Copy, Eye, EyeOff, KeyRound, LockKeyhole, ScanLine, ShieldCheck, Smartphone, Sparkles, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { describedBy, Field } from "@/components/app/field";
import { Notice } from "@/components/app/notice";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api/client";
import { ApiError, describeError } from "@/lib/api/problem";
import type { FlowStepResponse, LoginResult, NextStepResponse, Role, TotpEnrollment } from "@/lib/api/types";
import { cn } from "@/lib/utils";

import { AuthHeading } from "./auth-heading";
import { CodeInput } from "./code-input";

const ROLE_HOME: Record<Role, string> = {
  PLATFORM_SUPER_ADMIN: "/platform",
  ORGANIZATION_ADMIN: "/organization",
  DEVELOPER: "/workspace",
};

const FIRST_TIME_STEPS: { Icon: LucideIcon; label: string }[] = [
  { Icon: ScanLine, label: "Scan QR code" },
  { Icon: Smartphone, label: "Verify a code" },
  { Icon: LockKeyhole, label: "Choose password" },
  { Icon: KeyRound, label: "Save recovery codes" },
];

const MIN_PASSWORD = 12;
const MAX_PASSWORD = 128;

/**
 * Every secret here (flow token, TOTP secret, recovery codes, passwords) lives only in component
 * state for the current step and is dropped when the flow ends. Nothing is written to storage.
 */
type Step =
  | { name: "credentials"; notice?: { tone: "ok" | "info" | "warn"; text: string } }
  | { name: "totp"; flowToken: string }
  | { name: "enroll"; flowToken: string; enrollment: TotpEnrollment }
  | { name: "password"; flowToken: string; recoveryCodes: string[] }
  | { name: "codes"; recoveryCodes: string[]; activated: boolean };

export function AuthFlow({ initialNotice }: { initialNotice?: { tone: "ok" | "info" | "warn"; text: string } }) {
  const [step, setStep] = useState<Step>({ name: "credentials", notice: initialNotice });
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

  const restart = (text: string) => setStep({ name: "credentials", notice: { tone: "warn", text } });

  switch (step.name) {
    case "credentials":
      return <Credentials headingRef={heading} notice={step.notice} onNext={setStep} />;
    case "totp":
      return <TotpStep headingRef={heading} flowToken={step.flowToken} onRestart={restart} />;
    case "enroll":
      return <EnrollStep headingRef={heading} step={step} onNext={setStep} onRestart={restart} />;
    case "password":
      return <PasswordStep headingRef={heading} step={step} onNext={setStep} onRestart={restart} />;
    case "codes":
      return (
        <CodesStep
          headingRef={heading}
          step={step}
          onDone={() =>
            setStep({
              name: "credentials",
              notice: {
                tone: "ok",
                text: step.activated
                  ? "Your account is active. Sign in with your username and new password."
                  : "Your authenticator is set up. Sign in to continue.",
              },
            })
          }
        />
      );
  }
}

type HeadingRef = { headingRef: React.RefObject<HTMLHeadingElement | null> };

function flowExpired(error: unknown): boolean {
  return error instanceof ApiError && error.is("invalid_credentials");
}

function Stepper({ current }: { current: 0 | 1 | 2 }) {
  const steps = ["Authenticator", "Password", "Recovery codes"];
  return (
    <ol className="flex items-center gap-1.5" aria-label="Account setup progress">
      {steps.map((label, index) => (
        <li key={label} className="flex flex-1 flex-col gap-1.5" aria-current={index === current ? "step" : undefined}>
          <span className={cn("h-1 rounded-full", index <= current ? "bg-brand" : "bg-line")} />
          <span className={cn("text-2xs font-semibold", index === current ? "text-brand-text" : "text-ink-3")}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

function Credentials({
  headingRef,
  notice,
  onNext,
}: HeadingRef & { notice?: { tone: "ok" | "info" | "warn"; text: string }; onNext: (step: Step) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usernameError = touched && !username.trim() ? "Enter your username." : undefined;
  const passwordError = touched && !password ? "Enter your password." : undefined;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    setError(null);
    if (!username.trim() || !password) return;
    setBusy(true);
    try {
      const flow = await apiRequest<FlowStepResponse>("POST", "/api/v1/auth/login", {
        body: { username: username.trim().toLowerCase(), password },
      });
      setPassword("");
      if (flow.next_step === "totp") {
        onNext({ name: "totp", flowToken: flow.flow_token });
        return;
      }
      const enrollment = await apiRequest<TotpEnrollment>("POST", "/api/v1/auth/enrollment/totp", {
        body: { flow_token: flow.flow_token },
      });
      onNext({ name: "enroll", flowToken: flow.flow_token, enrollment });
    } catch (caught) {
      setError(caught instanceof ApiError ? describeError(caught) : "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <AuthHeading focusRef={headingRef} title="Sign in">
        Use the username and password your organization admin gave you.
      </AuthHeading>
      {notice ? (
        <Notice tone={notice.tone} role="status">
          <span className="text-current">{notice.text}</span>
        </Notice>
      ) : null}
      {error ? (
        <Notice tone="err" role="alert">
          <span className="text-current">{error}</span>
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field id="username" label="Username" error={usernameError}>
          <Input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={64}
            placeholder="e.g. jane.doe"
            className="h-10 text-base"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            {...describedBy("username", usernameError)}
          />
        </Field>
        <Field id="password" label="Password" error={passwordError}>
          <div className="relative flex items-center">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              maxLength={256}
              className="h-10 pr-10 text-base"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              {...describedBy("password", passwordError)}
            />
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-1.5"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </Field>
        <Button type="submit" variant="primary" size="lg" block disabled={busy}>
          {busy ? "Checking…" : "Continue"}
        </Button>
      </form>
      <section aria-labelledby="first-time" className="rounded-lg border border-line bg-panel p-4">
        <h2 id="first-time" className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="size-4 text-brand-text" aria-hidden />
          First time signing in?
        </h2>
        <p className="mt-1 text-xs text-ink-2">
          Use the temporary password your admin gave you. You&apos;ll then set up your account in four short steps:
        </p>
        <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {FIRST_TIME_STEPS.map(({ Icon, label }, index) => (
            <li key={label} className="flex flex-col items-start gap-1.5 rounded-md border border-line-subtle bg-surface p-2">
              <span className="flex w-full items-center justify-between">
                <Icon className="size-3.5 text-brand-text" aria-hidden />
                <span className="mono text-2xs! text-ink-3">{index + 1}</span>
              </span>
              <span className="text-xs leading-tight font-medium">{label}</span>
            </li>
          ))}
        </ol>
      </section>
      <p className="flex items-start gap-2 text-xs text-ink-3">
        <CircleHelp className="mt-px size-3.5 flex-none" aria-hidden />
        <span>
          Forgot your password or lost your phone? Ask an Organization Admin in your organization. They can issue a new temporary password or
          reset two-step verification.
        </span>
      </p>
    </>
  );
}

function TotpStep({ headingRef, flowToken, onRestart }: HeadingRef & { flowToken: string; onRestart: (text: string) => void }) {
  const router = useRouter();
  const [mode, setMode] = useState<"code" | "recovery">("code");
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (mode === "code" && !/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    if (mode === "recovery" && !recovery.trim()) {
      setError("Enter one of your recovery codes.");
      return;
    }
    setBusy(true);
    try {
      const body = mode === "code" ? { flow_token: flowToken, code } : { flow_token: flowToken, recovery_code: recovery.trim() };
      const result = await apiRequest<LoginResult>("POST", "/api/v1/auth/login/totp", { body });
      router.replace(ROLE_HOME[result.session.user.role]);
      router.refresh();
    } catch (caught) {
      setBusy(false);
      setCode("");
      if (caught instanceof ApiError && caught.is("too_many_attempts")) {
        onRestart(describeError(caught));
        return;
      }
      setError(
        flowExpired(caught)
          ? mode === "code"
            ? "That code didn't work. Codes change every 30 seconds; enter the current one. If it keeps failing, start again."
            : "That recovery code didn't work. Each code works once."
          : caught instanceof ApiError
            ? describeError(caught)
            : "Something went wrong. Try again.",
      );
    }
  }

  return (
    <>
      <AuthHeading focusRef={headingRef} icon={Smartphone} title="Two-step verification">
        {mode === "code"
          ? "Enter the 6-digit code from your authenticator app."
          : "Enter one of the recovery codes you saved when you set up your account. Each code works once."}
      </AuthHeading>
      {error ? (
        <Notice tone="err" role="alert">
          <span className="text-current">{error}</span>
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {mode === "code" ? (
          <CodeInput label="Authenticator code" value={code} onChange={setCode} invalid={Boolean(error)} disabled={busy} autoFocus />
        ) : (
          <Field id="recovery" label="Recovery code">
            <Input
              id="recovery"
              autoComplete="off"
              spellCheck={false}
              maxLength={32}
              className="mono h-10"
              value={recovery}
              onChange={(event) => setRecovery(event.target.value)}
              autoFocus
            />
          </Field>
        )}
        <Button type="submit" variant="primary" size="lg" block disabled={busy}>
          {busy ? "Verifying…" : "Verify and sign in"}
        </Button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Button
          variant="link"
          onClick={() => {
            setMode(mode === "code" ? "recovery" : "code");
            setError(null);
          }}
        >
          {mode === "code" ? "Use a recovery code instead" : "Use my authenticator app"}
        </Button>
        <Button variant="link" onClick={() => onRestart("Sign-in cancelled. Enter your details to start again.")}>
          Start again
        </Button>
      </div>
    </>
  );
}

function EnrollStep({
  headingRef,
  step,
  onNext,
  onRestart,
}: HeadingRef & { step: Extract<Step, { name: "enroll" }>; onNext: (step: Step) => void; onRestart: (text: string) => void }) {
  const [code, setCode] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const qrSource = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(step.enrollment.qr_svg)}`;
  const groupedSecret = step.enrollment.secret.replace(/(.{4})/g, "$1 ").trim();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code your app shows for StackNerve.");
      return;
    }
    setBusy(true);
    try {
      const next = await apiRequest<NextStepResponse>("POST", "/api/v1/auth/enrollment/totp/verify", {
        body: { flow_token: step.flowToken, code },
      });
      if (next.next_step === "set_password") {
        onNext({ name: "password", flowToken: step.flowToken, recoveryCodes: step.enrollment.recovery_codes });
      } else {
        onNext({ name: "codes", recoveryCodes: step.enrollment.recovery_codes, activated: false });
      }
    } catch (caught) {
      setBusy(false);
      setCode("");
      if (caught instanceof ApiError && caught.is("too_many_attempts")) {
        onRestart(describeError(caught));
        return;
      }
      setError(
        flowExpired(caught)
          ? "That code didn't match. Check the time on your phone is set automatically, then enter the current code."
          : caught instanceof ApiError
            ? describeError(caught)
            : "Something went wrong. Try again.",
      );
    }
  }

  return (
    <>
      <Stepper current={0} />
      <AuthHeading focusRef={headingRef} icon={ScanLine} title="Set up two-step verification">
        Scan this code with Google Authenticator or another authenticator app, then enter the 6-digit code it shows.
      </AuthHeading>
      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-line bg-panel p-4">
        {/* The QR is rendered as an image so any markup in the SVG can't run in the page. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrSource} alt="QR code for adding StackNerve to your authenticator app" width={148} height={148} className="flex-none rounded-[10px] border border-line bg-white p-2" />
        <div className="flex min-w-[180px] flex-1 flex-col gap-2 text-sm text-ink-2">
          <p>
            <b className="text-ink">Can&apos;t scan?</b> Enter this key in your app instead (time-based, 6 digits).
          </p>
          {showKey ? (
            <code className="mono rounded-sm border border-dashed border-line-strong bg-surface px-2 py-1.5 tracking-[0.08em] break-all text-ink">
              {groupedSecret}
            </code>
          ) : null}
          <Button size="sm" className="self-start" onClick={() => setShowKey((value) => !value)} aria-expanded={showKey}>
            {showKey ? <EyeOff /> : <KeyRound />}
            {showKey ? "Hide setup key" : "Show setup key"}
          </Button>
        </div>
      </div>
      {error ? (
        <Notice tone="err" role="alert">
          <span className="text-current">{error}</span>
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <CodeInput label="Code from your authenticator app" value={code} onChange={setCode} invalid={Boolean(error)} disabled={busy} />
        <Button type="submit" variant="primary" size="lg" block disabled={busy}>
          {busy ? "Verifying…" : "Verify code"}
        </Button>
      </form>
    </>
  );
}

function PasswordStep({
  headingRef,
  step,
  onNext,
  onRestart,
}: HeadingRef & { step: Extract<Step, { name: "password" }>; onNext: (step: Step) => void; onRestart: (text: string) => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

  const longEnough = password.length >= MIN_PASSWORD;
  const matches = password.length > 0 && password === confirm;
  const passwordError = serverErrors.new_password ?? (touched && !longEnough ? `Use at least ${MIN_PASSWORD} characters.` : undefined);
  const confirmError = serverErrors.confirm_password ?? (touched && longEnough && !matches ? "The passwords don't match." : undefined);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    setError(null);
    setServerErrors({});
    if (!longEnough || !matches) return;
    setBusy(true);
    try {
      await apiRequest<NextStepResponse>("POST", "/api/v1/auth/enrollment/password", {
        body: { flow_token: step.flowToken, new_password: password, confirm_password: confirm },
      });
      setPassword("");
      setConfirm("");
      onNext({ name: "codes", recoveryCodes: step.recoveryCodes, activated: true });
    } catch (caught) {
      setBusy(false);
      if (flowExpired(caught)) {
        onRestart("Your setup session expired. Sign in with your temporary password again to finish.");
        return;
      }
      if (caught instanceof ApiError && caught.is("validation_failed")) {
        setServerErrors(Object.fromEntries(caught.fieldErrors.map((item) => [item.field, item.message])));
      }
      setError(caught instanceof ApiError ? describeError(caught) : "Something went wrong. Try again.");
    }
  }

  return (
    <>
      <Stepper current={1} />
      <AuthHeading focusRef={headingRef} icon={KeyRound} title="Set your password">
        This replaces the temporary password your admin gave you. Nobody else will see it.
      </AuthHeading>
      {error ? (
        <Notice tone="err" role="alert">
          <span className="text-current">{error}</span>
        </Notice>
      ) : null}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field id="new-password" label="New password" required error={passwordError}>
          <div className="relative flex items-center">
            <Input
              id="new-password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              maxLength={MAX_PASSWORD}
              className="h-10 pr-10 text-base"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              {...describedBy("new-password", passwordError)}
            />
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-1.5"
              aria-label={show ? "Hide passwords" : "Show passwords"}
              aria-pressed={show}
              onClick={() => setShow((value) => !value)}
            >
              {show ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </Field>
        <Field id="confirm-password" label="Confirm password" required error={confirmError}>
          <Input
            id="confirm-password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            maxLength={MAX_PASSWORD}
            className="h-10 text-base"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            {...describedBy("confirm-password", confirmError)}
          />
        </Field>
        <ul className="flex flex-col gap-1 text-xs" aria-label="Password requirements">
          {[
            { ok: longEnough, text: `At least ${MIN_PASSWORD} characters` },
            { ok: matches, text: "Both passwords match" },
          ].map((rule) => (
            <li key={rule.text} className={cn("flex items-center gap-1.5", rule.ok ? "text-ok" : "text-ink-3")}>
              {rule.ok ? <CircleCheck className="size-3.5" aria-hidden /> : <span className="size-3.5 rounded-full border border-current" aria-hidden />}
              {rule.text}
              <span className="sr-only">{rule.ok ? "(met)" : "(not met yet)"}</span>
            </li>
          ))}
        </ul>
        <Button type="submit" variant="primary" size="lg" block disabled={busy}>
          {busy ? "Saving…" : "Set password and activate"}
        </Button>
      </form>
    </>
  );
}

function CodesStep({ headingRef, step, onDone }: HeadingRef & { step: Extract<Step, { name: "codes" }>; onDone: () => void }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = step.recoveryCodes.join("\n");

  return (
    <>
      <Stepper current={2} />
      <AuthHeading focusRef={headingRef} icon={ShieldCheck} tone="ok" title="Save your recovery codes">
        If you lose your phone, each code lets you sign in once. This is the only time they&apos;re shown.
      </AuthHeading>
      <ul className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-panel p-3" aria-label="Recovery codes">
        {step.recoveryCodes.map((code) => (
          <li key={code} className="mono rounded-sm border border-line-subtle bg-surface px-2 py-1.5 text-center text-sm! tracking-[0.06em]">
            {code}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy codes"}
        </Button>
        <Button
          size="sm"
          onClick={() => {
            const url = URL.createObjectURL(new Blob([`StackNerve recovery codes\n\n${text}\n`], { type: "text/plain" }));
            const link = document.createElement("a");
            link.href = url;
            link.download = "stacknerve-recovery-codes.txt";
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          Download .txt
        </Button>
      </div>
      <label className="flex cursor-pointer items-start gap-2.5 text-sm">
        <Checkbox checked={saved} onCheckedChange={(value) => setSaved(value === true)} className="mt-0.5" />
        I&apos;ve stored these codes somewhere safe, like a password manager.
      </label>
      <Button variant="primary" size="lg" block disabled={!saved} onClick={onDone}>
        Continue to sign in
      </Button>
    </>
  );
}
