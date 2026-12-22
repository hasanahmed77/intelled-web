import Link from "next/link";
import { ViewportSection } from "@/shared/ui/viewport-section";
import { FormPendingBar, FormPendingBarButton } from "@/shared/ui/form-pending-bar";
import { requireAdminUser } from "@/features/auth/server";
import { CopyButton } from "@/features/billing/components/copy-button";
import { createPromoterAction, recordPayoutAction, setPromoterActiveAction } from "@/features/billing/promoter-actions";
import { listPromoters } from "@/features/billing/promoters";

type SearchParams = Promise<{ status?: string; error?: string }>;

const field =
  "w-full rounded-2xl border border-ink-700 bg-ink-950/80 px-4 py-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-accent";
const DONE: Record<string, string> = { created: "Promoter added.", updated: "Promoter updated.", paid: "Payment recorded." };

export default async function AdminPromotersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminUser("/admin/promoters");
  const [params, promoters] = await Promise.all([searchParams, listPromoters()]);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://intelled.org";
  const owed = promoters.reduce((sum, p) => sum + p.owed_bdt, 0);

  return (
    <ViewportSection center>
      <div className="w-full max-w-6xl space-y-8">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.24em] text-accent">Admin</p>
          <h1 className="text-4xl font-semibold">Promoters</h1>
          <p className="max-w-3xl text-muted">
            A code takes money off a student&rsquo;s first payment. The promoter earns their share when you approve a payment.{" "}
            <Link href="/admin/payments" className="text-accent hover:underline">
              Review payments
            </Link>
          </p>
        </div>

        {params.status && DONE[params.status] ? (
          <div role="status" className="card border-accent/40 bg-accent/10 p-4 text-sm text-zinc-100">{DONE[params.status]}</div>
        ) : null}
        {params.error ? (
          <div role="alert" className="card border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">{params.error}</div>
        ) : null}

        <div className="card p-6">
          <p className="text-sm text-muted">You owe promoters</p>
          <p className="mt-3 text-3xl font-semibold" data-testid="total-owed">৳{owed}</p>
        </div>

        <form action={createPromoterAction} className="card relative space-y-4 overflow-hidden p-6">
          <FormPendingBar />
          <h2 className="text-xl font-semibold">Add a promoter</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-2 text-sm text-zinc-300">
              <span>Name</span>
              <input name="name" required maxLength={80} className={field} />
            </label>
            <label className="space-y-2 text-sm text-zinc-300">
              <span>Code</span>
              <input name="code" required maxLength={20} placeholder="e.g. RAFI" className={`${field} uppercase placeholder:normal-case`} />
            </label>
            <label className="space-y-2 text-sm text-zinc-300">
              <span>Their bKash number (optional)</span>
              <input name="payoutNumber" type="tel" maxLength={20} className={field} />
            </label>
          </div>
          <p className="text-sm text-muted">৳50 off the student&rsquo;s first payment, and 20% for the promoter on their first 6 payments.</p>
          <FormPendingBarButton label="Add promoter" className="button button-primary" />
        </form>

        {promoters.length === 0 ? (
          <div className="card p-8 text-center text-sm text-muted">No promoters yet.</div>
        ) : (
          <div className="space-y-4">
            {promoters.map((p) => {
              const link = `${siteUrl}/?ref=${p.code}`;
              return (
                <div key={p.id} className="card space-y-5 p-6" data-testid={`promoter-${p.code}`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold">{p.name}</h2>
                        <span className="rounded-full border border-ink-700 px-2.5 py-1 font-mono text-xs text-zinc-300">{p.code}</span>
                        {p.active ? null : <span className="text-xs text-red-200">Code off</span>}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                        <span className="break-all">{link}</span>
                        <CopyButton value={link} label="Copy link" />
                      </div>
                      <p className="text-sm text-muted">
                        ৳{p.discount_bdt} off · {p.commission_percent}% for {p.max_payments} payments
                        {p.payout_number ? ` · bKash ${p.payout_number}` : ""}
                      </p>
                    </div>
                    <form action={setPromoterActiveAction}>
                      <input type="hidden" name="promoterId" value={p.id} />
                      <input type="hidden" name="active" value={String(!p.active)} />
                      <button className="button">{p.active ? "Turn code off" : "Turn code on"}</button>
                    </form>
                  </div>

                  <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {([["Paying students", p.students], ["Earned", `৳${p.earned_bdt}`], ["Paid", `৳${p.paid_bdt}`], ["You owe", `৳${p.owed_bdt}`]] as const).map(
                      ([label, value]) => (
                        <div key={label}>
                          <dt className="text-sm text-muted">{label}</dt>
                          <dd className="mt-1 text-2xl font-semibold">{value}</dd>
                        </div>
                      )
                    )}
                  </dl>

                  {p.owed_bdt > 0 ? (
                    <form action={recordPayoutAction} className="relative space-y-3 overflow-hidden rounded-2xl border border-ink-700 bg-ink-900/65 p-4">
                      <FormPendingBar />
                      <input type="hidden" name="promoterId" value={p.id} />
                      <p className="text-sm text-zinc-300">Sent them money with bKash? Record it here. This doesn&rsquo;t send anything.</p>
                      <div className="grid gap-3 md:grid-cols-[10rem_1fr_auto] md:items-end">
                        <label className="space-y-2 text-sm text-zinc-300">
                          <span>Amount (৳)</span>
                          <input name="amountBdt" type="number" min={1} max={p.owed_bdt} step={1} defaultValue={p.owed_bdt} required className={field} />
                        </label>
                        <label className="space-y-2 text-sm text-zinc-300">
                          <span>Transaction ID (optional)</span>
                          <input name="reference" maxLength={64} className={field} />
                        </label>
                        <FormPendingBarButton label="Record payment" className="button" />
                      </div>
                    </form>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ViewportSection>
  );
}
