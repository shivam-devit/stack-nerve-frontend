import type { ReactNode } from "react";

import { GuardedLink } from "./navigation-guard";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-ink-3">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {index > 0 ? (
              <span className="text-line-strong" aria-hidden>
                /
              </span>
            ) : null}
            {last || !item.href ? (
              <span className={last ? "font-semibold text-ink" : undefined} aria-current={last ? "page" : undefined}>
                {item.label}
              </span>
            ) : (
              <GuardedLink href={item.href} className="rounded-xs px-1 py-0.5 text-ink-2 no-underline hover:bg-hover hover:text-ink">
                {item.label}
              </GuardedLink>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  meta,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1>{title}</h1>
          {meta}
        </div>
        {description ? <p className="mt-1 max-w-[720px] text-ink-2">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
