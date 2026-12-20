"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";

/** Six single-digit boxes; typing advances, Backspace goes back, pasting fills every box. */
export function CodeInput({
  value,
  onChange,
  invalid,
  disabled,
  label,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  label: string;
  autoFocus?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, index) => value[index] ?? "");

  function setFrom(index: number, text: string) {
    const clean = text.replace(/\D/g, "");
    if (!clean) return;
    const next = (value.slice(0, index) + clean).slice(0, 6);
    onChange(next);
    refs.current[Math.min(next.length, 5)]?.focus();
  }

  return (
    <div role="group" aria-label={label} className="flex justify-between gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          value={digit}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of 6`}
          aria-invalid={invalid || undefined}
          maxLength={6}
          className={cn(
            "mono h-14 w-full max-w-[52px] rounded-md border border-line-strong bg-surface text-center text-[22px]! font-semibold text-ink focus:border-brand focus:shadow-[0_0_0_3px_var(--brand-ring)] focus:outline-none",
            index === 3 && "ml-2",
            invalid && "border-err",
          )}
          onChange={(event) => {
            if (event.target.value === "") {
              onChange(value.slice(0, index));
              return;
            }
            setFrom(index, event.target.value.slice(-1));
          }}
          onPaste={(event) => {
            event.preventDefault();
            setFrom(0, event.clipboardData.getData("text"));
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digit && index > 0) {
              onChange(value.slice(0, index - 1));
              refs.current[index - 1]?.focus();
            }
          }}
        />
      ))}
    </div>
  );
}
