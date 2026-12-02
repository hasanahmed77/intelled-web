import Link from "next/link";
import type { ProfileDashboardProps } from "@/features/profile/components/dashboard/types";
import { SectionHeading, getRemainingDaysLabel } from "@/features/profile/components/dashboard/parts";

export function SubscriptionTab({ props }: { props: ProfileDashboardProps }) {
  const remainingDaysLabel = getRemainingDaysLabel(props.periodEnd);
  return (
    <div className="space-y-6">
      <SectionHeading title="Subscription" />
      <div className="card space-y-6 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-muted">Current plan</p>
            <p className="mt-1 text-xl font-semibold uppercase sm:text-2xl">{props.planName}</p>
          </div>
          <span className="inline-flex w-fit rounded-full border border-ink-700 px-3 py-1 text-xs uppercase tracking-widest text-zinc-300">
            {props.planStatus.toUpperCase()}
          </span>
        </div>
        <div className="grid gap-6 border-t border-ink-800 pt-5 md:grid-cols-2">
          <div>
            <p className="text-xs text-muted">Period ends</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-medium">
              {props.periodEnd ? new Date(props.periodEnd).toLocaleDateString() : "N/A"}
              {remainingDaysLabel ? (
                <span className="text-xs font-normal italic text-muted">({remainingDaysLabel})</span>
              ) : null}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">
              {props.planId === "free" ? "Curated sets used" : "Static sets used"}
            </p>
            <p className="mt-2 text-base font-medium">
              {props.planId === "free" ? props.freeUsed : props.staticUsed}
              {props.planId === "free"
                ? ` / ${props.freeLimit}`
                : props.staticLimit !== null
                ? ` / ${props.staticLimit}`
                : ""}
            </p>
          </div>
        </div>
        <div className="grid gap-6 border-t border-ink-800 pt-5 md:grid-cols-2">
            <div>
              <p className="text-xs text-muted">AI sets used</p>
              <p className="mt-2 text-base font-medium">
                {props.aiUsed}
                {props.aiLimit !== null ? ` / ${props.aiLimit}` : ""}
              </p>
            </div>
            {props.planId !== "free" ? (
            <div>
              <p className="text-xs text-muted">Plan mix</p>
              <p className="mt-2 text-base font-medium">
                {props.staticLimit ?? 0} static / {props.aiLimit ?? 0} AI
              </p>
            </div>
            ) : (
            <div>
              <p className="text-xs text-muted">Free allowance</p>
              <p className="mt-2 text-base font-medium">
                {props.freeLimit} curated / {props.aiLimit ?? 0} AI
              </p>
            </div>
            )}
          </div>
      </div>
      {props.planId === "free" && (
        <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="font-semibold">Upgrade your plan</p>
            <p className="mt-1 text-sm text-muted">
              Unlock larger curated practice quotas and more AI practice access.
            </p>
          </div>
          <Link href="/pricing" className="button button-primary">
            View plans
          </Link>
        </div>
      )}
    </div>
  );
}
