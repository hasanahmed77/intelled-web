import Link from "next/link";

/** Shown in place of something only paid plans include (Guided mode, Medium and Hard sets). */
export function PaidLock({ title, body, testId, backHref, backLabel }: { title: string; body: string; testId: string; backHref?: string; backLabel?: string }) {
  return (
    <section className="card space-y-4 border-accent/40 p-6" data-testid={testId}>
      <p className="text-xs uppercase tracking-widest text-accent">Full access</p>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="max-w-2xl text-muted">{body}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/pricing" className="button button-primary">
          Get full access
        </Link>
        {backHref ? (
          <Link href={backHref} className="button">
            {backLabel ?? "Back"}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

export const PAID_SETS_TEXT = "Easy sets are free in every topic. Medium and Hard sets, and Guided mode, come with full access: one payment, no monthly fee.";
