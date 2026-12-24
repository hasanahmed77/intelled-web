import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { ViewportSection } from "@/shared/ui/viewport-section";
import { FormPendingBar, FormPendingBarButton } from "@/shared/ui/form-pending-bar";
import { submitManualPaymentRequestAction } from "@/features/billing/manual-actions";
import { CopyButton } from "@/features/billing/components/copy-button";
import { requireUser } from "@/features/auth/server";
import { isManualBillingEnabled } from "@/features/billing/config";
import { getCurrentSubscription, listActivePlans } from "@/features/billing/data";
import { fetchPendingManualPayment } from "@/features/billing/manual-payments";
import { paymentQr } from "@/features/billing/payment-qr";
import { hasPaidPlan, PLANS_ON_SALE } from "@/features/billing/plan-access";
import { priceForStudent } from "@/features/billing/promoters";
import { REFERRAL_COOKIE } from "@/features/billing/referral-code";

type SearchParams = Promise<{ planId?: string; status?: string; error?: string; code?: string }>;

const field =
  "w-full rounded-xl border border-ink-700 bg-transparent px-4 py-3 text-[15px] text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-accent";

function StepNumber({ n }: { n: number }) {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink-700 text-xs font-semibold text-zinc-400">
      {n}
    </span>
  );
}

function PaymentNumber({ value }: { value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-700 px-4 py-3">
      <span className="font-mono text-xl tracking-wide text-white" data-testid="bkash-number">
        {value}
      </span>
      <CopyButton value={value} />
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children?: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <StepNumber n={n} />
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
            We&rsquo;re checking it and will switch on full access, usually within a few hours. We&rsquo;ll email you as soon as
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

  // paid once: a student who has it never pays again
  if (hasPaidPlan((await getCurrentSubscription(user.id)).subscription)) {
    return (
      <ViewportSection center>
        <div className="w-full max-w-md space-y-3 text-center" data-testid="already-paid">
          <h1 className="text-3xl font-semibold">You have full access</h1>
          <p className="text-zinc-400">Every set and the guided path are yours. There&rsquo;s nothing more to pay.</p>
          <Link href="/practice" className="button button-dark-accent mt-4 inline-flex">
            Keep practising
          </Link>
        </div>
      </ViewportSection>
    );
  }

  // a promoter's code: typed here, or remembered from their link
  const price = await priceForStudent({
    userId: user.id,
    priceBdt: plan.price_bdt,
    typedCode: params.code,
    linkCode: (await cookies()).get(REFERRAL_COOKIE)?.value
  });
  const qr = paymentQr(price.priceBdt);

  return (
    <ViewportSection center>
      <div className="w-full max-w-lg space-y-8">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{plan.name}</p>
          <h1 className="text-5xl font-semibold tracking-tight" data-testid="checkout-price">
            {price.discountBdt > 0 ? <s className="mr-3 text-3xl font-normal text-zinc-500">৳{plan.price_bdt}</s> : null}৳{price.priceBdt}
          </h1>
          {price.discountBdt > 0 ? (
            <p className="text-sm text-accent" data-testid="code-applied">
              Code {price.code}: ৳{price.discountBdt} off
            </p>
          ) : null}
          <p className="text-zinc-400">Pay once. Every maths set and the guided path, with no monthly fee.</p>
        </header>

        {params.error ? (
          <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {params.error}
          </p>
        ) : null}

        {price.discountBdt > 0 ? null : (
          <form action="/billing/manual" className="space-y-2">
            <label htmlFor="code" className="block text-sm text-zinc-400">
              Have a code?
            </label>
            <div className="flex gap-3">
              <input id="code" name="code" defaultValue={params.code} maxLength={20} required className={`${field} uppercase`} />
              <button className="button shrink-0">Apply</button>
            </div>
            {price.problem ? (
              <p role="alert" className="text-sm text-red-200">
                {price.problem}
              </p>
            ) : null}
          </form>
        )}

        <form action={submitManualPaymentRequestAction} className="card relative space-y-8 overflow-hidden p-6 sm:p-8">
          <FormPendingBar />
          <input type="hidden" name="planId" value={plan.id} />
          <input type="hidden" name="code" value={price.code ?? ""} />
          <input type="hidden" name="shownPriceBdt" value={price.priceBdt} />
          <ol className="space-y-8">
            {qr ? (
              <li className="space-y-4">
                <div className="flex gap-4">
                  <StepNumber n={1} />
                  <div className="space-y-1 pt-0.5">
                    <p className="font-medium text-zinc-100">Scan to pay ৳{price.priceBdt}</p>
                    <p className="text-sm text-zinc-400">
                      Use bKash or any bank app that scans Bangla QR.{" "}
                      {price.discountBdt > 0 ? "Your discount is already in the code." : "The amount is already in the code."}
                    </p>
                  </div>
                </div>
                <Image
                  src={qr.src}
                  alt={`Bangla QR code to pay ৳${price.priceBdt}`}
                  width={qr.width}
                  height={qr.height}
                  className="h-auto w-full rounded-xl bg-white"
                  priority
                  data-testid="payment-qr"
                />
                <p className="text-center text-sm text-zinc-400 sm:hidden">
                  Paying on this phone?{" "}
                  <a href={qr.src} download={`intelled-qr-${price.priceBdt}.jpg`} className="text-accent hover:underline">
                    Save the QR
                  </a>{" "}
                  and open it in your app&rsquo;s scanner.
                </p>
                <div className="space-y-2 border-t border-ink-700 pt-4">
                  <p className="text-sm text-zinc-400">Or send ৳{price.priceBdt} with bKash Send Money to</p>
                  <PaymentNumber value={bkashNumber} />
                </div>
              </li>
            ) : (
              <Step n={1} title={`Send ৳${price.priceBdt} with bKash Send Money to`}>
                <PaymentNumber value={bkashNumber} />
              </Step>
            )}

            <Step n={2} title="Tell us which payment is yours">
              <label className="block space-y-1.5">
                <span className="text-sm text-zinc-400">Your phone number (if you used bKash, that bKash number)</span>
                <input name="payerNumber" type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" className={field} required />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-zinc-400">Transaction ID or reference number</span>
                <input name="transactionId" type="text" placeholder="e.g. 9A1BC2D3EF" className={`${field} uppercase placeholder:normal-case`} required />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-zinc-400">Note (optional). If you used a bank app, add the bank and account name.</span>
                <input name="notes" type="text" maxLength={400} className={field} />
              </label>
            </Step>
          </ol>

          <FormPendingBarButton label="Submit payment" />
          <p className="text-center text-xs text-zinc-500">We check every payment by hand and email you once full access is on.</p>
        </form>
      </div>
    </ViewportSection>
  );
}
