import Image from "next/image";
import Link from "next/link";
import { ViewportSection } from "@/shared/ui/viewport-section";
import { FormPendingBar, FormPendingBarButton } from "@/shared/ui/form-pending-bar";
import { submitManualPaymentRequestAction } from "@/features/billing/manual-actions";
import { CopyButton } from "@/features/billing/components/copy-button";
import { requireUser } from "@/features/auth/server";
import { isManualBillingEnabled } from "@/features/billing/config";
import { listActivePlans } from "@/features/billing/data";
import { fetchPendingManualPayment } from "@/features/billing/manual-payments";
import { PLANS_ON_SALE } from "@/features/billing/plan-access";

type SearchParams = Promise<{ planId?: string; status?: string; error?: string }>;

const field =
  "w-full rounded-xl border border-ink-700 bg-transparent px-4 py-3 text-[15px] text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-accent";

function Step({ n, title, children }: { n: number; title: string; children?: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink-700 text-xs font-semibold text-zinc-400">
        {n}
      </span>
      <div className="min-w-0 flex-1 space-y-3 pt-0.5">
        <p className="font-medium text-zinc-100">{title}</p>
        {children}
      </div>
    </li>
  );
}

export default async function ManualBillingPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser("/pricing");
  const params = await searchParams;
  const planId = PLANS_ON_SALE.find((id) => id === params.planId) ?? PLANS_ON_SALE[0];
  const plan = (await listActivePlans()).find((p) => p.id === planId) ?? null;
  const bkashNumber = process.env.NEXT_PUBLIC_BKASH_PAYMENT_NUMBER?.trim() ?? "";

  if (!isManualBillingEnabled() || !plan || !bkashNumber) {
    return (
      <ViewportSection center>
        <div className="w-full max-w-md space-y-3 text-center">
          <h1 className="text-3xl font-semibold">Payments are paused</h1>
          <p className="text-zinc-400">Please check back soon. Every Easy set stays free in the meantime.</p>
          <Link href="/practice" className="button button-dark-accent mt-4 inline-flex">
            Keep practising
          </Link>
        </div>
      </ViewportSection>
    );
  }

  // one payment at a time: while one is waiting for review, show it instead of the form
  const pending = await fetchPendingManualPayment(user.id);
  if (pending) {
    return (
      <ViewportSection center>
        <div className="w-full max-w-md space-y-4 text-center" data-testid="payment-submitted">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl text-black">✓</div>
          <h1 className="text-3xl font-semibold">Payment received</h1>
          <p className="text-zinc-400">
            We&rsquo;re checking it and will switch on {plan.name}, usually within a few hours. We&rsquo;ll email you as soon as
            it&rsquo;s done.
          </p>
          <p className="text-sm text-zinc-500">
            Transaction ID <span className="font-mono text-zinc-300">{pending.transaction_id}</span> · ৳{pending.amount_bdt}
          </p>
          <p className="text-sm text-zinc-500">
            You can make another payment once this one is approved or rejected. Paid by mistake? Email{" "}
            <a href="mailto:support@intelled.org" className="text-accent hover:underline">
              support@intelled.org
            </a>
            .
          </p>
          <Link href="/practice" className="button button-dark-accent mt-2 inline-flex">
            Back to practice
          </Link>
        </div>
      </ViewportSection>
    );
  }

  return (
    <ViewportSection center>
      <div className="w-full max-w-lg space-y-8">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{plan.name}</p>
          <h1 className="text-5xl font-semibold tracking-tight">৳{plan.price_bdt}</h1>
          <p className="text-zinc-400">{plan.duration_days} days of every set and the guided path. Nothing renews automatically.</p>
        </header>

        {params.error ? (
          <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {params.error}
          </p>
        ) : null}

        <form action={submitManualPaymentRequestAction} className="card relative space-y-8 overflow-hidden p-6 sm:p-8">
          <FormPendingBar />
          <input type="hidden" name="planId" value={plan.id} />
          <ol className="space-y-8">
            <Step n={1} title={`Send ৳${plan.price_bdt} with bKash Send Money to`}>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-700 px-4 py-3">
                <span className="font-mono text-xl tracking-wide text-white" data-testid="bkash-number">
                  {bkashNumber}
                </span>
                <CopyButton value={bkashNumber} />
              </div>
            </Step>

            <li className="space-y-3">
              <p className="text-center text-sm text-zinc-400">Or scan this code in the bKash app</p>
              <Image
                src="/payments/bkash-qr.jpg"
                alt="bKash QR code for the number above"
                width={758}
                height={874}
                className="h-auto w-full rounded-xl bg-white"
                priority
              />
            </li>

            <Step n={2} title="Tell us which payment is yours">
              <label className="block space-y-1.5">
                <span className="text-sm text-zinc-400">The bKash number you paid from</span>
                <input name="payerNumber" type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" className={field} required />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-zinc-400">Transaction ID</span>
                <input name="transactionId" type="text" placeholder="e.g. 9A1BC2D3EF" className={`${field} uppercase placeholder:normal-case`} required />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-zinc-400">Note (optional)</span>
                <input name="notes" type="text" maxLength={400} className={field} />
              </label>
            </Step>
          </ol>

          <FormPendingBarButton label="Submit payment" />
          <p className="text-center text-xs text-zinc-500">We check every payment by hand and email you once your plan is on.</p>
        </form>
      </div>
    </ViewportSection>
  );
}
