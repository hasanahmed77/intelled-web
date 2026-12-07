"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { fetchWorksheetPageAction } from "@/features/profile/actions";
import type { WorksheetItem } from "@/features/profile/components/dashboard/types";
import { SectionHeading, toTitleCase } from "@/features/profile/components/dashboard/parts";

export function ProblemSetsTab({
  initialWorksheets,
  totalWorksheets,
}: {
  initialWorksheets: WorksheetItem[];
  totalWorksheets: number;
}) {
  const [worksheets, setWorksheets] = useState(initialWorksheets);
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  // archived sets are never trimmed to a plan limit (L-1)
  const effectiveMax = totalWorksheets;
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(effectiveMax / pageSize));
  const currentPageItems = worksheets.slice((page - 1) * pageSize, page * pageSize);
  const loadedPages = Math.max(1, Math.ceil(worksheets.length / pageSize));
  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;

  const pageNumbers = useMemo(() => {
    const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
    return [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
  }, [page, totalPages]);

  const goToPage = useCallback((nextPage: number) => {
    if (isPending || nextPage < 1 || nextPage > totalPages) {
      return;
    }

    if (nextPage <= loadedPages) {
      setPage(nextPage);
      return;
    }

    const offset = (nextPage - 1) * pageSize;
    const remaining = effectiveMax - offset;

    if (remaining <= 0) {
      return;
    }

    startTransition(async () => {
      const next = await fetchWorksheetPageAction(offset, remaining);
      setWorksheets((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const merged = [...prev];
        for (const item of next) {
          if (!existingIds.has(item.id)) {
            merged.push(item);
          }
        }
        return merged;
      });
      setPage(nextPage);
    });
  }, [effectiveMax, isPending, loadedPages, pageSize, totalPages]);

  return (
    <div className="space-y-6">
      <div id="archived-sets">
        <SectionHeading title="Archived sets" />
      </div>
      {worksheets.length === 0 ? (
        <div className="card p-8 text-center text-sm text-muted">
          No archived sets. Sets from before the new worksheets would appear here.{" "}
          <Link href="/practice" className="text-accent underline underline-offset-4">
            Go to Practice
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted">
            Sets from before the new worksheets. They&apos;re kept here to look back on and can&apos;t be submitted.
          </p>
          <div className="grid gap-4 xl:grid-cols-2">
            {currentPageItems.map((ws) => (
              <Link
                key={ws.id}
                className="card group p-4 transition hover:border-accent sm:p-5"
                href={`/practice/${ws.id}`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <h3 className="min-w-0 text-sm font-semibold leading-snug transition group-hover:text-accent sm:text-base">
                    {toTitleCase(ws.title)}
                  </h3>
                  <span
                    className={`inline-flex w-fit shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${
                      ws.done
                        ? "border-green-500/40 text-green-400"
                        : "border-amber-500/40 text-amber-300"
                    }`}
                  >
                    {ws.done ? "Submitted" : "Not submitted"}
                  </span>
                </div>
                <div className="mt-4 flex flex-col gap-1 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
                  <span className="uppercase tracking-widest">{ws.difficulty}</span>
                  <span>{new Date(ws.created_at).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex flex-col items-center gap-3 pt-2">
              {isPending ? (
                <span className="flex items-center gap-2 text-xs text-muted">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-ink-600 border-t-accent" />
                  Loading page
                </span>
              ) : null}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={!canGoPrev || isPending}
                  className="rounded-full border border-ink-700 px-3 py-1 text-xs text-muted transition hover:border-zinc-500 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                {pageNumbers.map((pageNumber, index) => {
                  const previous = pageNumbers[index - 1];
                  const showGap = previous && pageNumber - previous > 1;

                  return (
                    <span key={pageNumber} className="flex items-center gap-2">
                      {showGap ? <span className="text-xs text-muted">…</span> : null}
                      <button
                        type="button"
                        onClick={() => goToPage(pageNumber)}
                        disabled={isPending}
                        className={`h-9 min-w-9 rounded-full border px-3 text-xs transition ${
                          pageNumber === page
                            ? "border-accent bg-accent/10 text-accent"
                            : "border-ink-700 text-muted hover:border-zinc-500 hover:text-zinc-200"
                        } disabled:cursor-not-allowed disabled:opacity-60`}
                      >
                        {pageNumber}
                      </button>
                    </span>
                  );
                })}
                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={!canGoNext || isPending}
                  className="rounded-full border border-ink-700 px-3 py-1 text-xs text-muted transition hover:border-zinc-500 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
