const NEVER_SHOWN = [
  "SQL statements",
  "Query parameters",
  "Query results",
  "Record values",
  "Passwords",
  "TOTP secrets",
  "Recovery codes",
  "Session tokens",
  "Database credentials",
];

/** The categories StackNerve never records in audit history, shown struck through. */
export function NeverShown() {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Never recorded or shown">
      {NEVER_SHOWN.map((item) => (
        <li
          key={item}
          className="inline-flex h-[22px] items-center rounded-[5px] border border-line bg-surface px-2 text-[11.5px] text-ink-2 line-through decoration-ink-3"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
