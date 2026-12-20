import { ChevronRight, RotateCcw } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/** Keyset pagination: the contract offers "next" only, so "back" returns to the first page. */
export function CursorPager({
  shown,
  noun,
  isFirstPage,
  firstHref,
  nextHref,
  nextLabel = "Next page",
}: {
  shown: number;
  noun: string;
  isFirstPage: boolean;
  firstHref: string;
  nextHref: string | null;
  nextLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5 text-xs text-ink-3">
      <span>
        {shown} {noun} on this page{nextHref ? " · more available" : isFirstPage ? "" : " · end of list"}
      </span>
      <div className="ml-auto flex gap-1.5">
        {!isFirstPage ? (
          <Button asChild size="sm">
            <Link href={firstHref}>
              <RotateCcw aria-hidden />
              First page
            </Link>
          </Button>
        ) : null}
        {nextHref ? (
          <Button asChild size="sm">
            <Link href={nextHref}>
              {nextLabel}
              <ChevronRight aria-hidden />
            </Link>
          </Button>
        ) : (
          <Button size="sm" disabled>
            {nextLabel}
            <ChevronRight aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}
